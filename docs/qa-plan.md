# TourFlow — QA Plan

## Test pyramid

```
       /\
      /  \   E2E (Playwright)         — happy paths only
     /----\
    /      \  Integration (Vitest)    — API routes against test DB
   /--------\
  /          \ Unit (Vitest + RTL)    — utils, hooks, components
 /____________\
```

## Coverage targets

| Layer       | Target |
| ----------- | ------ |
| Unit        | 80 %   |
| Integration | 60 %   |
| E2E         | core flows: signup → upload → publish → view |

## Frameworks

- **Vitest** — fast unit + integration runner.
- **React Testing Library** — for components.
- **Playwright** — E2E in Chrome, Safari, Firefox.
- **Lighthouse CI** — perf budgets on key routes.

## Required tests

### Unit / utils

- `lib/utils.ts` — `slugify`, `formatBytes`, `timeAgo`, `safeJson` edge cases.
- `lib/api/rateLimit.ts` — buckets reset after window, deny over limit.
- `lib/api/responses.ts` — `zodToFieldErrors` collapses nested paths.

### API integration

- `POST /api/upload` rejects > 500 MB / wrong mime / unauth users.
- `POST /api/tours` 422 on bad payload, 409 on dup slug.
- `POST /api/webhooks/supersplat` 401 on missing/wrong signature.
- `PATCH /api/tours/[id]` only mutates owner's tour (RLS).

### Components

- `GradientButton` — renders as anchor when `href` is set.
- `UploadZone` — calls `onFileAccepted`, shows progress, surfaces error +
  retry path.
- `WizardStepper` — shows correct active / done states for each step.
- `PlayCanvasViewer` — falls back gracefully when `playcanvas` import
  fails or WebGL is unavailable.

### E2E (Playwright)

1. Sign up via email → redirected to `/dashboard`.
2. Drop a fixture video → wizard advances → publish → tour appears in grid.
3. Open `/tour/<id>` in incognito → renders title + viewer placeholder.
4. Toggle Pricing FAQ accordion.

### Performance budgets (Lighthouse CI)

| Page             | Mobile perf ≥ | LCP ≤ | TBT ≤ | CLS ≤ |
| ---------------- | -------------- | ----- | ----- | ----- |
| `/`              | 90             | 2.5 s | 200 ms| 0.05  |
| `/dashboard`     | 85             | 3.0 s | 300 ms| 0.05  |
| `/tour/[id]`     | 80             | 4.0 s | 600 ms| 0.05  |

## Accessibility

- Run `axe-core` against the rendered DOM in the E2E suite for `/`,
  `/pricing`, `/dashboard`, `/tour/[id]`.
- Manual screen-reader pass (NVDA + VoiceOver) before each release.

## Browser matrix

- Chrome / Edge ≥ 110
- Firefox ≥ 110
- Safari ≥ 16
- iOS Safari ≥ 16
- Android Chrome ≥ 110

## CI

GitHub Actions workflow:

1. `npm ci`
2. `npm run lint`
3. `npm run type-check`
4. `npm run test --run` (Vitest)
5. `npx playwright install --with-deps && npx playwright test`
6. Lighthouse CI on the production preview URL.
