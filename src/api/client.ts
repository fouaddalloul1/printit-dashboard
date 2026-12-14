import axios, { type AxiosError } from "axios";
import type { ApiErrorBody, CsrfTokenResponse } from "@/types/api";

/**
 * Default to the same-origin proxy (`/api/v1`) so the backend's
 * SameSite=Strict session cookie is kept by the browser.
 * Set VITE_API_URL to an absolute URL only if that URL shares the site.
 */
const API_BASE = import.meta.env.VITE_API_URL || "/api/v1";

/** True when requests go through the Vite/reverse proxy (relative base URL). */
const USING_PROXY = !/^https?:\/\//i.test(API_BASE);

/** Host used only to rewrite absolute media URLs to same-origin paths (set in .env). */
const BACKEND_HOST =
  (import.meta.env.VITE_BACKEND_HOST as string | undefined)?.trim() ?? "";

// Normalize absolute URLs emitted by the configured local/tunnel backend too.
const PROXY_TARGET_HOST = (() => {
  try { return new URL(import.meta.env.VITE_PROXY_TARGET || '').hostname }
  catch { return '' }
})()

function isBackendHost(hostname: string): boolean {
  return (
    (BACKEND_HOST !== "" && hostname === BACKEND_HOST) ||
    (PROXY_TARGET_HOST !== "" && hostname === PROXY_TARGET_HOST) ||
    hostname.endsWith(".onrender.com")
  );
}

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // Session cookie (required for auth)
  headers: {
    Accept: "application/json",
  },
  timeout: 90_000, // Render free tier can cold-start slowly.
});

let csrfToken: string | null = null;
let csrfRequest: Promise<string> | null = null;

/** Fetch CSRF token (required before any unsafe method). Call again after login. */
export async function ensureCsrf(): Promise<string> {
  if (csrfToken) return csrfToken;
  if (!csrfRequest) {
    csrfRequest = api
      .get<CsrfTokenResponse>("/auth/csrf-token")
      .then(({ data }) => {
        csrfToken = data.csrfToken;
        return data.csrfToken;
      })
      .finally(() => {
        csrfRequest = null;
      });
  }
  return csrfRequest;
}

export function clearCsrf() {
  csrfToken = null;
  csrfRequest = null;
}

api.interceptors.request.use(async (config) => {
  const method = config.method?.toUpperCase();
  if (method && ["POST", "PATCH", "PUT", "DELETE"].includes(method)) {
    const token = await ensureCsrf();
    config.headers["X-CSRF-Token"] = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // An expired/rotated session invalidates the cached CSRF token.
    if ((error as AxiosError)?.response?.status === 401) clearCsrf();
    return Promise.reject(error);
  }
);

/**
 * Normalize a media URL. Product images are served from `/media/*`; in dev the
 * Vite proxy handles that path. Absolute Render URLs are reduced to a path so
 * the same-origin proxy keeps working (and session-protected images keep their
 * cookie).
 */
export function resolveAssetUrl(url: string | null | undefined): string {
  if (!url) return "";
  if (!USING_PROXY) return url;
  if (url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    if (isBackendHost(parsed.hostname)) {
      return `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    // Not an absolute URL; return as-is.
  }
  return url;
}

/**
 * Request photo URLs are session-protected API paths. Keep them same-origin so
 * the browser sends the `sid` cookie when the link/image is opened.
 */
export function resolveProtectedUrl(url: string | null | undefined): string {
  if (!url) return "";
  let path = url;
  if (/^https?:\/\//i.test(path)) {
    try {
      const parsed = new URL(path);
      if (isBackendHost(parsed.hostname)) {
        path = `${parsed.pathname}${parsed.search}`;
      } else {
        return url;
      }
    } catch {
      return url;
    }
  }
  if (path.startsWith("/api/")) return path;
  if (
    path.startsWith("/custom-requests") ||
    path.startsWith("/admin/") ||
    path.startsWith("/orders") ||
    path.startsWith("/quotes")
  ) {
    return `/api/v1${path}`;
  }
  return path;
}

export function getApiErrorStatus(err: unknown): number | undefined {
  return (err as AxiosError)?.response?.status;
}

export function getApiErrorMessage(err: unknown): string {
  const ax = err as AxiosError<ApiErrorBody>;
  const body = ax.response?.data;
  const status = ax.response?.status;

  // Prefer structured API message when present, but never surface raw
  // Express-style "Cannot METHOD /path" strings to the user.
  const raw =
    (typeof body?.error?.message === "string" && body.error.message) ||
    (typeof body?.error === "string" ? body.error : null);

  if (raw && !/^Cannot\s+(GET|POST|PUT|PATCH|DELETE)\s+\//i.test(raw)) {
    return raw;
  }

  if (status === 401) return "انتهت الجلسة. سجّل الدخول مرة أخرى.";
  if (status === 403) return "ليس لديك صلاحية للوصول.";
  if (status === 404) return "العنصر غير موجود.";
  if (status === 405) return "هذه العملية غير مدعومة من الخادم.";
  if (status === 409) return "تعارض في حالة المورد.";
  if (status === 422) return "البيانات المدخلة غير صالحة.";
  if (status === 429) return "تم تجاوز الحد المسموح. حاول لاحقاً.";
  if (ax.code === "ECONNABORTED") return "انتهت مهلة الاتصال بالخادم. حاول مرة أخرى.";
  if (ax.code === "ERR_NETWORK") return "تعذّر الاتصال بالخادم. تحقق من الشبكة.";
  return "حدث خطأ غير متوقع.";
}
