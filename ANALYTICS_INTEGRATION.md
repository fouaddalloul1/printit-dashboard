# Admin analytics — local integration

The existing Dashboard page now uses the finalized `GET /api/v1/admin/analytics/overview` endpoint for all analytics. No new dependencies, hosted configuration changes, or authentication changes.

## Local setup

Use the updated backend (port 3003) and its existing database/session configuration. In the Dashboard `.env.local` retain:

```dotenv
VITE_API_URL=/api/v1
VITE_PROXY_TARGET=http://localhost:3003
VITE_USE_MOCKS=false
VITE_CUSTOM_REQUEST_CHAT=true
VITE_REALTIME_ENABLED=true
VITE_RESUME_REVIEW=true
```

Restart Vite if environment values change. Existing `/socket.io` proxy remains `changeOrigin: false`, `ws: true`; `/api` and `/media` unchanged. Chat, notification and quote workflows are preserved. No analytics feature flag is necessary: older backends return an error state, and latest activity remains independently available. Never fall back to estimates from paginated lists.

## Contract and presentation

- Default: last 30 inclusive Damascus calendar days, daily buckets, threshold 5. Quick ranges: 7/30/365 days (365 defaults to monthly). Apply custom date range, daily/monthly grouping and nonnegative safe-integer threshold. Maximum 366 inclusive days. The browser sends only `from`, `to`, `groupBy`, `lowStockThreshold` with the existing session cookie; GET needs no CSRF.
- All-time product/order/request counts and current review queue are labelled separately from period statistics. Inventory is current, not date-filtered; low-stock details are limited to 20, zero stock is separate.
- Order value is based on creation date (includes unpaid, excludes cancelled, includes shipping). Paid metrics use successful mock attempt creation time. Failed attempts can be repeated for one order. Merchandise excludes shipping. All payments are mock, not real receipts.
- Known estimated costs already include quantity and may be partial. Null average and estimated gross profit are displayed as unavailable; estimated gross profit is not net profit. The server decides availability and totals.
- Time-series order and zero-filled buckets are preserved. Monthly buckets may be partial. Charts use numeric coordinates, while monetary summary cards and tables format original decimal strings without floating-point total calculations. Top products retain server ranking (paid catalog merchandise sales, not order quantity).
- Existing latest order/request widgets retain their prior list fetch (first 100 rows, latest five displayed), independently of analytics. No list is used for authoritative totals. Analytics cache key includes admin ID and all applied filters. Existing logout cache clear applies. Analytics refreshes on mount, focus, manual refresh, and existing realtime inbox/reconnection refresh signals when available; signals are not assumed to be a complete analytics feed.

## Presentation refinement

The four original overview cards appear above the analytics heading. The original theme tokens, card styles, 2×2 chart grid, gradient area chart, vertical activity bars, doughnut status chart, horizontal top-product bars and five custom-request status cards remain. Quick ranges use the original segmented styling. Detailed filters are closed initially, while the applied date range and grouping remain visible.

The area and activity charts use a compact metric selector rather than extra charts or overlapping series. Defaults remain non-cancelled order value and created orders. The alternatives use the corresponding server totals and bucket fields (merchandise sales, successful mock payment amount, paid-order count and successful mock attempts). Product ranking is still the server ranking by paid merchandise sales. Product details, secondary financial metrics and inventory details are initially collapsed; the financial headline values and inventory alert counts remain visible. Native HTML disclosures require no dependency. Latest activity widgets and all requests, authentication, realtime and hosting configuration are unchanged.

Presentation acceptance: inspect Arabic/English and light/dark at desktop and mobile widths; open each disclosure with keyboard and mouse; switch both chart metrics; compare visible totals and expanded values against the same API response. Check that empty periods keep all-time counts and inventory and that unauthorized/error responses hide old analytics. The new `AnalyticsPanel.test.ts` uses server-rendered markup with mocked data and charts; it does not replace browser testing.

## Acceptance checks (run against the migrated local backend)

1. `npm run typecheck && npm run build && npm test`, then `npm run lint`. No dependency change in this batch.
2. Sign in as a verified ADMIN. Open Dashboard and inspect Network: one GET to `/api/v1/admin/analytics/overview` with the four query parameters; compare every displayed metric to its response. Confirm `/admin/orders` and `/admin/custom-requests` are only used by the latest activity widgets.
3. Select a single day, a leap-day range, a 366-day range, monthly partial dates, threshold zero, and an empty period. Reject reversed or 367-day ranges and invalid threshold before network calls.
4. Check an unpaid order is included in order value but not paid sales, a cancelled order is excluded from order value, and an old order paid in range appears in paid sales. Confirm successful mock amount includes shipping, merchandise does not. Verify null average/profit versus actual zero, partial costs and negative profit.
5. Compare time series including zero buckets, all seven order statuses, all five custom statuses, top-product order and inventory details with the response. Confirm all-time counts and current inventory do not change merely because dates change (unless underlying data changes).
6. Expire the session (401), test a non-admin/unverified session (403), and stop the backend (network error) using authorized local test accounts. No stale analytics should render in an error state. Retry when available. Ensure latest activity still has independent loading/error handling. Do not test these cases against shared production data.
7. Verify Arabic/English, RTL/LTR, dark/light, mobile, latest detail links, and chat in both directions. Confirm Socket.IO still connects on `/socket.io` without proxy modifications.

## Verification limits

In the artifact environment: Node 22.16.0 and global TypeScript 5.8.3. `npm ci --offline` fails with ENOTCACHED; registry DNS is unavailable, and installed project dependencies are absent. Node is below the project's react-router engine requirement. Full build/typecheck/lint/Vitest and real browser integration are not verified here. A direct HTTP attempt to localhost:3003 returned connection refused. Run the above acceptance checks on the developer's machine. No Render/Netlify deployment has been attempted.

### Presentation refinement verification

21 isolated mocked-render checks executed successfully using the actual transpiled component and stub hooks/components; syntax transpilation passed for 97 TS/TSX files. The new Vitest SSR tests were added but not executed with the actual runner because dependency installation remains blocked. No actual browser rendering or local backend integration was performed in this environment.
