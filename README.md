# Thinkplore UI

React + Vite frontend for Thinkplore Learning. Use the sibling `thinkplore-backend` project to run the Django REST API. The MVP shell supports public activity discovery and detail pages, with saved activities available after sign-in.

## Run locally

With Node.js 22 or newer and the backend running on port 8000:

```sh
npm ci
npm run dev
```

Open [Thinkplore](http://127.0.0.1:5175/). Browse the catalog as a visitor, or choose **Sign in** → **Create account** to save activities. Use the account you created when returning to the app. The backend stores this data in its local database.

Vite proxies same-origin `/api` requests to Django. Use the Vite URL in your browser for sign-in, so the session cookie and CSRF token travel through the same origin. To target another local API port, set `THINKPLORE_API_TARGET` when starting Vite.

## Catalog fixtures

Run `npm test` to check the catalog interface. For a deterministic local catalog preview, start the dev server with `VITE_CATALOG_SOURCE=fixture npm run dev`. The fixture changes only public catalog data. Account and write requests still use Django. Production builds always use the API.

Home, Learning, and detail read the same catalog snapshot. Detail resolves the existing activity slug within that snapshot. When the Learning epics add pagination, the catalog list can adopt the planned `count`, `next`, `previous`, and `results` response. Direct detail loading will use the activity slug endpoint and keep its existing 404 behavior.

## Design system preview

With the Vite development server running, open [the design system preview](http://127.0.0.1:5175/dev/design-system) to review the shared cards, badges, progress, overlays, and feedback alongside the approved design tokens and form controls. The preview is available in development builds.

## Check the build

```sh
npm run build
npm run preview
```

The preview server runs on port 4175 and also proxies the API. Serve the static `dist/` output at the origin root. Forward `/api/` to Django and serve existing static files before returning `index.html` for frontend routes. This lets a direct visit or reload of `/learning/activities/paper-boats` load the app. Missing assets and API requests should keep their own error responses.

## Navigation and weekly planning

Home and Learning are public destinations. Home contains the signed-in saved-activity section. Dedicated Saved and Profile links can be added when those screens are ready. Older links such as `/#/learning/activities/paper-boats` update to the clean path in place. Search uses the `q` query parameter, and each applied filter uses its dimension ID with one parameter per selected value.

Weekly planning is off by default. Set `VITE_ENABLE_WEEKLY_PLAN=true` when starting Vite or building the frontend to preview the stretch feature. The disabled shell skips weekly-plan API requests. Catalog activities and developmental tags are sample data.

## Home and discovery

Deploy the backend through EP05 before this frontend branch. Home uses `/api/framework/` to link to skill-filtered Learning URLs. Signed-in parents with an active child see age-matched activities. Saved and featured activities remain available independently of those recommendations. Registration offers an optional child-profile setup step.
