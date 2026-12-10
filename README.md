# GR8BUY

GR8BUY is a full-stack e-commerce demo. Shoppers can browse a product catalog, search and filter products, manage a cart and wishlist, and create an account. An admin can add, update, and delete catalog products.

The React frontend and Express API live in one repository and deploy together to one Vercel project using Vercel Services. MongoDB stores products, users, carts, and wishlists.

## Features

- Product listing, details, category filtering, search, and pagination
- Responsive shopping cart and wishlist, persisted locally for guests and in MongoDB for signed-in users
- Registration, login, session restore, and logout using an HTTP-only JWT cookie
- Admin-only product creation, editing, and deletion
- Product stock validation when saving cart quantities
- Currency display converted from USD to INR using a public currency data feed
- Seed script to import the DummyJSON starter catalog into MongoDB

## Tech stack

- **Frontend:** React, Vite, React Router, Redux Toolkit, Tailwind CSS
- **Backend:** Node.js, Express 5, Mongoose
- **Authentication:** bcryptjs password hashing, JWT, HTTP-only cookie
- **Database:** MongoDB
- **Hosting:** Vercel Services (one project and one shared deployment)

## Repository layout

```text
GR8BUY/
├── backend/
│   ├── src/
│   │   ├── config/        # MongoDB and cookie configuration
│   │   ├── controllers/   # Request handling and business logic
│   │   ├── middleware/    # Login and admin access checks
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # API route definitions
│   │   ├── scripts/       # Product catalog seed script
│   │   └── utils/         # Shared product ID lookup
│   └── docs/              # API schema and manual verification guide
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── redux/
│       └── lib/api.js     # Same-origin API requests to /api
└── vercel.json            # Frontend/backend services and URL routing
```

## Local setup

### 1. Configure the backend

From `backend/`, install dependencies and create a local `.env` file based on `.env.example`:

```bash
npm install
npm run dev
```

Set `PORT=8000` locally so it matches the Vite proxy in `frontend/vite.config.js`. Configure `MONGODB_URI`, `MONGO_DB_NAME`, and `JWT_SECRET` in `backend/.env`. Never commit real credentials.

### 2. Start the frontend

In a second terminal, from `frontend/`:

```bash
npm install
npm run dev
```

The frontend calls `/api`. During local development, Vite proxies those requests to `http://localhost:8000`.

### 3. Seed starter products (optional)

From `backend/`, after setting the database values in `.env`:

```bash
npm run seed
```

The script imports the DummyJSON starter catalog with upserts keyed by `sourceId`, so rerunning it updates those starter records rather than adding duplicates. It does not delete custom products.

## Backend architecture and data flow

Routes map HTTP methods and paths to controllers. Controllers validate input, apply business rules, call Mongoose models, and return JSON. Authentication and admin middleware protect private operations. `src/index.js` configures Express, connects MongoDB, and mounts the route groups.

```text
Browser → /api route → Express router → middleware → controller → Mongoose → MongoDB
```

The main MongoDB collections are `products`, `users`, `carts`, and `wishlists`. Cart and wishlist records belong to a user and reference product documents. Starter products use their external numeric `sourceId` as the public `id`; products created by an admin use their MongoDB ObjectId string as the public `id`.

## API documentation

The machine-readable OpenAPI schema is [backend/docs/openapi.yaml](backend/docs/openapi.yaml). It describes routes, request bodies, cookie authentication, and response shapes. A manual verification checklist is in [backend/docs/TESTING.md](backend/docs/TESTING.md).

All API paths use the `/api` prefix:

| Area | Endpoints | Access |
| --- | --- | --- |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` | Public, except `/me` |
| Products | `GET /api/products`, `GET /api/products/{id}` | Public |
| Cart | `GET /api/cart`, `PUT /api/cart` | Signed-in user |
| Wishlist | `GET /api/wishlist`, `PUT /api/wishlist` | Signed-in user |
| Admin products | `POST /api/admin/products`, `PATCH /api/admin/products/{id}`, `DELETE /api/admin/products/{id}` | Admin |

## Validation and security

- Registration checks the name, email format, and password rules. Passwords are hashed before storage.
- Product and cart input is validated by controller checks and Mongoose schema validators.
- Cart quantities must be positive integers and cannot exceed available stock.
- Cart, wishlist, and current-user routes require a valid JWT cookie. Admin product routes also require the `admin` role.
- The password field is excluded from normal user queries and removed from JSON output.
- Secrets are supplied through environment variables. Use `MONGODB_URI`, `MONGO_DB_NAME`, and `JWT_SECRET` in local and Vercel settings.
- Vercel routes `/api/...` to the backend and other paths to the frontend on the same origin, so the deployed frontend does not need a separate API URL or CORS configuration.
- Controllers log server-side failures and return JSON error messages with appropriate HTTP status codes.

## Testing and verification

The backend includes automated route, access-control, and Mongoose validation tests. Use the [manual verification checklist](backend/docs/TESTING.md) as well to exercise database-backed behavior before submission.

Run the backend test suite from `backend/`:

```bash
npm test
```

Frontend quality commands, run from `frontend/`:

```bash
npm run lint
npm run build
```

## Deployment

The root [`vercel.json`](vercel.json) defines two Vercel Services: the Vite frontend in `frontend/` and the Express backend in `backend/`. It routes `/api/...` to Express and all other paths to the frontend. Import the repository root as one Vercel project; do not set the project root to either subfolder.

Add the backend variables `MONGODB_URI`, `MONGO_DB_NAME`, and `JWT_SECRET` to the Vercel project’s Environment Variables. Do not add `VITE_API_URL`; the frontend uses the same-origin `/api` path. Vercel environment variables are not copied from local `.env` files.

## Screenshots

| Home | Product details |
| --- | --- |
| ![GR8BUY home page](frontend/screenshots/home.png) | ![GR8BUY product details](frontend/screenshots/product.png) |

| Cart | Wishlist |
| --- | --- |
| ![GR8BUY cart](frontend/screenshots/cart.png) | ![GR8BUY wishlist](frontend/screenshots/wishlist.png) |

## Author

Kshitij Udhan · [GitHub](https://github.com/kshitijudhan)
