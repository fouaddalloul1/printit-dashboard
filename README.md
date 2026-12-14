# Print It Admin Dashboard

Print It is a team project for selling ready-made and custom 3D-printed parts. This dashboard is the operations interface for verified administrators. It manages catalog products and variants, reviews custom requests and quotes, and tracks orders, inventory, and store performance. It supports Arabic and English, RTL and LTR layouts, and light and dark themes.

## Frontend contributions

- Added customer account details to order and custom-request views, alongside separate shipping information.
- Added estimated unit cost inputs for product variants and estimated costs in order details. Aligned displayed order transitions with the API workflow.
- Integrated the Resume Review control and locked quote quantity to the customer's request quantity.
- Integrated persistent request chat with retries that reuse `clientMessageId`.
- Connected analytics to `GET /api/v1/admin/analytics/overview`. The dashboard shows daily or monthly data for the selected Damascus date range, including merchandise sales, mock payments, estimated costs and gross profit, inventory, and top products. The presentation retains the team's overview cards and chart styles. See [analytics integration](ANALYTICS_INTEGRATION.md).

## Architecture and API integration

React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, Axios, Zustand, React Hook Form, Zod, Recharts, and Vitest. `src/pages` contains admin routes, `src/features` contains feature components and models, and `src/api` contains REST clients and query keys. The Axios client sends the session cookie and uses a session-bound `X-CSRF-Token` for writes. Local Vite proxies `/api` and `/media` on the frontend origin.

With realtime enabled, Socket.IO signals updates on `/socket.io`. The app refetches the corresponding REST data and sends chat messages via REST. Foreground polling refreshes chat when the socket is unavailable, and slower reconciliation continues while connected. Sign-out and account changes clear private query state. See [realtime integration](REALTIME_INTEGRATION.md).

## Local setup

Use Node.js 24 LTS (verified on 24.22.1), npm, a compatible Print It API, and a verified Admin account. For local setup, copy `.env.example` to `.env.local`, set the target for your development API, then run:

```sh
npm ci
npm run dev
```

Open `http://localhost:3001`. When running both apps on localhost, use separate browser profiles for Customer and Admin sessions.

| Setting | Local use |
| --- | --- |
| `VITE_API_URL` | Keep `/api/v1` for the same-origin proxy. |
| `VITE_PROXY_TARGET` | Set the local API address, for example `http://localhost:3003`. |
| `VITE_BACKEND_HOST` | Optional legacy hostname setting used to derive the HTTPS proxy target when `VITE_PROXY_TARGET` is unset. |
| `VITE_USE_MOCKS` | Set `false` for REST integration. |
| `VITE_CUSTOM_REQUEST_CHAT`, `VITE_REALTIME_ENABLED`, `VITE_RESUME_REVIEW` | Enable against an API that supports the corresponding workflows. |

Use `VITE_*` only for public browser configuration. The dashboard labels test payments as mock and profitability figures as estimates.

## Verification

```sh
npm run typecheck
npm run build
npm run lint
npm test
```

Local frontend verification passed on Node.js 24.22.1 with 75 tests across 13 files. The suite covers analytics schema, filtering and rendered markup, order transitions, quote input, unit costs, chat retries, and the development proxy. Live browser/API and hosted verification are pending.

## Team and repositories

Print It was developed by the original project team through the SANAD program. Fouad Dalloul contributed the frontend workflows and API integration documented here, building on the team's original dashboard design and the backend team's API implementation. Some earlier frontend improvements by Fouad were delivered to the team through Alaa and are recorded with their existing attribution in the [original Customer repository](https://github.com/160442/printit-project/commit/e94b3d32b350e76561f2a39e4cdd75c9081e2055).

- [Customer frontend](https://github.com/fouaddalloul1/printit-project) and [original Customer repository](https://github.com/160442/printit-project)
- [Original Admin Dashboard repository](https://github.com/160442/printit-dashboard)
- [Backend reference fork](https://github.com/fouaddalloul1/print_it) and [original backend repository](https://github.com/amal795-max/print_it)
