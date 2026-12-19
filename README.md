# Pet It Right

An ethical pet lifestyle-matching web application, complete pet care encyclopedia, and transparent affiliate pet gear storefront.

## Features
- **"Which Pet Do You Deserve?" Algorithm**: Evaluates identity/solo-routine context, household size & dynamics (kids/elderly), work hours, home type (apartment/bungalow/studio), floor level & elevator/balcony-net safety, daily time, monthly budget, and cleanliness tolerance. Includes **No-Suffering Guardrails** to warn when a pet would experience neglect or distress.
- **9-Point Pet Care Dossiers**: Covers caring level, attention span, adorableness, daily care routine, maintenance & grooming, monthly cost breakdown (`₹ INR` / `$ USD` toggle), vaccination & deworming schedule, best-case scenarios, worst-case scenarios, and linked essential gear.
- **Pet Gear & Toys Affiliate Storefront**: Searchable/filterable catalog where every product displays its exact merchant & destination domain before clicking, plus a **Starter Kit** selector and an **Owner Affiliate Link Manager** (`localStorage` + JSON export) so you can add or edit your own affiliate URLs directly in the browser.

## Run Locally
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```

## Deploying
The site uses real URLs (`/pets/beagle`, `/gear?pet=Cat`, …) via React Router, so the host must
serve `index.html` for every path (an "SPA fallback"):
- **Netlify:** add `public/_redirects` containing `/*  /index.html  200`
- **Vercel:** add `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`
- **Nginx:** `try_files $uri /index.html;`

## Design system
- Tokens (color, type, spacing, radius, shadow, motion): `src/styles/tokens.css`
- Shared UI components: `src/components/ui/`
- Routes and navigation config: `src/routes.ts`
