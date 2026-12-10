# API verification checklist

The backend test suite uses Node's built-in test runner. It starts the Express app on a temporary local port, stubs database model calls for route tests, and checks Mongoose schema validation without connecting to MongoDB.

Run it from `backend/`:

```bash
npm test
```

These tests do not verify live MongoDB persistence or the deployed Vercel routing. Use the manual plan below with Postman, Thunder Client, or another API client for those checks. Mark a case as passed only after you run it against the local or deployed app.

## Setup

- Local API origin: `http://localhost:8000`
- Deployed API origin: the GR8BUY Vercel domain
- All API paths start with `/api`.
- Import [`openapi.yaml`](openapi.yaml) into an API client to generate requests.
- Keep the API client's cookie jar enabled. Login sets the `token` cookie used by protected routes.
- Create or use a regular test account and a separate admin account. Do not make registration assign the admin role.

## Catalog

| Request | Expected result |
| --- | --- |
| `GET /api/products` | `200`; JSON includes `products` array and `total` |
| `GET /api/products/1` | `200` for an existing seeded product |
| `GET /api/products/not-an-id` | `400` with a JSON `message` |
| `GET /api/products/99999999` | `404` if that product ID does not exist |

## Authentication

| Request | Expected result |
| --- | --- |
| `POST /api/auth/register` with valid name, email, and password | `201`; user and role returned; no password returned |
| Register again with the same email | `409` |
| Register with an invalid email or password that fails the documented rules | `400` |
| `POST /api/auth/login` with valid credentials | `200`; user returned and `token` cookie set |
| Login with an incorrect password | `401` |
| `GET /api/auth/me` with the login cookie | `200`; current user returned |
| `GET /api/auth/me` without a valid cookie | `401` |
| `POST /api/auth/logout`, then `GET /api/auth/me` | Logout returns `200`; the subsequent current-user request returns `401` |

## Cart and wishlist

Run each protected request once without a cookie to confirm it returns `401`, then repeat while signed in.

| Request | Expected result |
| --- | --- |
| `GET /api/cart` | `200`; JSON includes `items` array |
| `PUT /api/cart` with `{ "items": [{ "id": 1, "quantity": 1 }] }` | `200` if product 1 exists and has stock |
| Save a cart with quantity `0`, a non-integer quantity, or duplicate IDs | `400` |
| Save a cart quantity greater than the product's stock | `409` |
| `GET /api/wishlist` | `200`; JSON includes `products` array |
| `PUT /api/wishlist` with `{ "ids": [1] }` | `200` if product 1 exists |
| Save an invalid ID or an ID for a missing product | `400` or `404`, respectively |

## Admin product access

| Request | Expected result |
| --- | --- |
| Create, update, or delete a product without a login cookie | `401` |
| Try an admin product route as a regular user | `403` |
| Create a product with all required fields as an admin | `201`; response includes `product` |
| Create a product missing required fields | `400` |
| Patch an existing product as an admin | `200`; response includes the updated `product` |
| Delete an existing product as an admin | `200` |
| Update or delete with a valid but missing product ID | `404` |

For a create request, include at least `title`, `description`, `category`, `price`, `stock`, `brand`, `sku`, `returnPolicy`, `thumbnail`, and `images`.

## Record results

Before submission, record the date, environment, requests run, and any failures in your project notes. Fix failures and rerun the affected cases. The checklist describes expected behavior; it is not evidence that the requests have already been run.
