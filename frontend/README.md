# GR8BUY frontend

This folder contains the React and Vite storefront. For the full project overview, backend architecture, API reference, and deployment notes, see the [repository README](../README.md).

## Run locally

```bash
npm install
npm run dev
```

The frontend calls the API using the same-origin `/api` path. During local development, `vite.config.js` proxies `/api` to `http://localhost:8000`; start the backend on port `8000` in a separate terminal.

## Available scripts

- `npm run dev` — start the Vite development server
- `npm run build` — create the production build in `dist/`
- `npm run preview` — preview the production build locally
- `npm run lint` — run ESLint on the frontend

## Frontend data flow

`src/lib/api.js` provides the shared fetch helper. Pages call it for product data. Redux Toolkit stores authentication, cart, wishlist, and currency state; the cart and wishlist sync to the backend for signed-in users and use browser storage for guest state.
