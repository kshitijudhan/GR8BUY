import test, { before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { Product } from "../src/models/product.model.js";
import { User } from "../src/models/user.model.js";

process.env.JWT_SECRET ??= "gr8buy-test-secret-only";

const app = createApp(express);
const testUserId = "64b000000000000000000001";
const originalUserFindById = User.findById;
let server;
let origin;

const shopper = {
  _id: testUserId,
  name: "Test Shopper",
  email: "shopper@example.com",
  role: "user",
};

const admin = { ...shopper, role: "admin" };

const tokenFor = (userId = testUserId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "5m",
  });

const send = (path, options = {}) =>
  fetch(`${origin}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

const signedIn = (user = shopper) => {
  User.findById = async () => user;
  return { Cookie: `token=${tokenFor()}` };
};

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }

  await mongoose.disconnect();
});

afterEach(() => {
  User.findById = originalUserFindById;
});

test("product listing returns the catalog shape and public IDs", async () => {
  const originalFind = Product.find;
  const product = {
    toObject: () => ({
      _id: "64b000000000000000000010",
      sourceId: 1,
      title: "Test Product",
    }),
  };

  Product.find = () => ({ sort: async () => [product] });

  try {
    const response = await send("/api/products");
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.total, 1);
    assert.equal(data.products[0].id, 1);
    assert.equal(data.products[0].sourceId, undefined);
  } finally {
    Product.find = originalFind;
  }
});

test("product detail rejects malformed IDs and reports missing products", async () => {
  const response = await send("/api/products/not-an-id");
  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.message, "Invalid product ID");
});

test("product detail returns 404 for an unknown numeric ID", async () => {
  const originalFindOne = Product.findOne;
  Product.findOne = async () => null;

  try {
    const response = await send("/api/products/99999999");
    const data = await response.json();

    assert.equal(response.status, 404);
    assert.equal(data.message, "Product not found");
  } finally {
    Product.findOne = originalFindOne;
  }
});

test("registration rejects invalid email and password before database access", async () => {
  const response = await send("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Test Shopper",
      email: "not-an-email",
      password: "weak",
    }),
  });
  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.message, "Please provide valid registration details");
});

test("login rejects missing credentials before database access", async () => {
  const response = await send("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "shopper@example.com" }),
  });
  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.message, "Email and password are required");
});

test("login returns the user and sets an HTTP-only cookie", async () => {
  const originalFindOne = User.findOne;
  const user = {
    _id: testUserId,
    name: shopper.name,
    email: shopper.email,
    role: "user",
    comparePassword: async () => true,
  };
  User.findOne = () => ({ select: async () => user });

  try {
    const response = await send("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: shopper.email, password: "Password1!" }),
    });
    const data = await response.json();
    const cookie = response.headers.get("set-cookie");

    assert.equal(response.status, 200);
    assert.equal(data.user.role, "user");
    assert.match(cookie, /token=/);
    assert.match(cookie, /HttpOnly/i);
  } finally {
    User.findOne = originalFindOne;
  }
});

test("logout clears the authentication cookie", async () => {
  const response = await send("/api/auth/logout", { method: "POST" });
  const cookie = response.headers.get("set-cookie");

  assert.equal(response.status, 200);
  assert.match(cookie, /token=/);
  assert.match(cookie, /Expires=/i);
});

test("current-user endpoint requires a valid login cookie", async () => {
  const response = await send("/api/auth/me");
  const data = await response.json();

  assert.equal(response.status, 401);
  assert.equal(data.message, "Please log in");
});

test("current-user endpoint returns the authenticated user", async () => {
  const headers = signedIn();
  const response = await send("/api/auth/me", { headers });
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.user.id, testUserId);
  assert.equal(data.user.role, "user");
});

test("cart and wishlist endpoints reject unauthenticated requests", async () => {
  const cartResponse = await send("/api/cart");
  const wishlistResponse = await send("/api/wishlist");

  assert.equal(cartResponse.status, 401);
  assert.equal(wishlistResponse.status, 401);
});

test("cart rejects invalid quantities before database access", async () => {
  const response = await send("/api/cart", {
    method: "PUT",
    headers: signedIn(),
    body: JSON.stringify({ items: [{ id: 1, quantity: 0 }] }),
  });
  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.message, "Cart items are invalid");
});

test("wishlist rejects malformed IDs before database access", async () => {
  const response = await send("/api/wishlist", {
    method: "PUT",
    headers: signedIn(),
    body: JSON.stringify({ ids: ["not-an-id"] }),
  });
  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.message, "Wishlist IDs are invalid");
});

test("admin routes reject unauthenticated users", async () => {
  const response = await send("/api/admin/products", {
    method: "POST",
    body: JSON.stringify({}),
  });

  assert.equal(response.status, 401);
});

test("admin routes reject a signed-in shopper", async () => {
  const response = await send("/api/admin/products", {
    method: "POST",
    headers: signedIn(shopper),
    body: JSON.stringify({}),
  });
  const data = await response.json();

  assert.equal(response.status, 403);
  assert.equal(data.message, "Admin access required");
});

test("admin can create a product", async () => {
  const originalCreate = Product.create;
  const productId = "64b000000000000000000020";
  const input = {
    title: "Test Product",
    description: "A product created by the API test",
    category: "test",
    price: 10,
    stock: 2,
    brand: "GR8BUY",
    sku: "TEST-1",
    returnPolicy: "7 days",
    thumbnail: "https://example.com/product.jpg",
    images: ["https://example.com/product.jpg"],
  };
  Product.create = async (product) => ({
    toObject: () => ({ _id: productId, ...product }),
  });

  try {
    const response = await send("/api/admin/products", {
      method: "POST",
      headers: signedIn(admin),
      body: JSON.stringify(input),
    });
    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.product.id, productId);
    assert.equal(data.product.title, input.title);
  } finally {
    Product.create = originalCreate;
  }
});

test("admin can update an existing product", async () => {
  const originalFindOne = Product.findOne;
  const productId = "64b000000000000000000021";
  const product = {
    _id: productId,
    title: "Old title",
    save: async () => {},
    toObject() {
      return { _id: this._id, title: this.title };
    },
  };
  Product.findOne = async () => product;

  try {
    const response = await send(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: signedIn(admin),
      body: JSON.stringify({ title: "Updated title" }),
    });
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.product.title, "Updated title");
    assert.equal(data.product.id, productId);
  } finally {
    Product.findOne = originalFindOne;
  }
});

test("admin can delete an existing product", async () => {
  const originalFindOneAndDelete = Product.findOneAndDelete;
  const productId = "64b000000000000000000022";
  Product.findOneAndDelete = async () => ({ _id: productId });

  try {
    const response = await send(`/api/admin/products/${productId}`, {
      method: "DELETE",
      headers: signedIn(admin),
    });
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.message, "Product deleted");
  } finally {
    Product.findOneAndDelete = originalFindOneAndDelete;
  }
});

test("product schema enforces required fields and price bounds", async () => {
  const missingFields = new Product({ title: "Incomplete item" });
  const missingFieldsError = await missingFields.validate().catch((error) => error);

  assert.ok(missingFieldsError.errors.description);
  assert.ok(missingFieldsError.errors.price);

  const invalidPrice = new Product({
    title: "Invalid price item",
    description: "Example",
    category: "Example",
    price: -1,
    stock: 1,
    brand: "Example",
    sku: "EXAMPLE-1",
    returnPolicy: "No returns",
    thumbnail: "https://example.com/item.jpg",
    images: ["https://example.com/item.jpg"],
  });
  const invalidPriceError = await invalidPrice.validate().catch((error) => error);

  assert.ok(invalidPriceError.errors.price);
});

test("user schema restricts roles to user or admin", async () => {
  const user = new User({
    name: "Test Shopper",
    email: "shopper@example.com",
    password: "Password1!",
    role: "owner",
  });

  const error = await user.validate().catch((validationError) => validationError);
  assert.ok(error.errors.role);
});
