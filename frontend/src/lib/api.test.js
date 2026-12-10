import { afterEach, describe, expect, it, vi } from "vitest";
import { getProducts, loginRequest, saveWishlist } from "./api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("frontend API requests", () => {
  it("loads products through the app API and includes cookies", async () => {
    const products = [{ id: 12, title: "Test item" }];
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ products }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(getProducts()).resolves.toEqual({ products });
    expect(fetchMock).toHaveBeenCalledWith("/api/products", {
      credentials: "include",
      headers: {},
    });
  });

  it("sends login details as JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ user: { id: "user-1" } }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const details = { email: "shopper@example.com", password: "secret" };

    await loginRequest(details);

    expect(fetchMock).toHaveBeenCalledWith("/api/auth/login", {
      credentials: "include",
      method: "POST",
      body: JSON.stringify(details),
      headers: { "Content-Type": "application/json" },
    });
  });

  it("sends wishlist product IDs to the API", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ message: "Wishlist saved" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await saveWishlist([{ id: 4 }, { id: 9 }]);

    expect(fetchMock.mock.calls[0][0]).toBe("/api/wishlist");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ ids: [4, 9] });
  });

  it("throws the server message and keeps the HTTP status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ message: "Please log in" }),
      }),
    );

    await expect(getProducts()).rejects.toMatchObject({
      message: "Please log in",
      status: 401,
    });
  });
});
