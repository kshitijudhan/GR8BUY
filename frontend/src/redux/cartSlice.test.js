import { beforeEach, describe, expect, it } from "vitest";
import cartReducer, {
  addToCart,
  decreaseQuantity,
  increaseQuantity,
} from "./cartSlice";

const product = { id: 7, title: "Spinner", stock: 2, price: 10 };

describe("cart state", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("adds an item with quantity one by default", () => {
    const state = cartReducer(undefined, addToCart(product));

    expect(state.cartItems).toEqual([{ ...product, quantity: 1 }]);
  });

  it("does not increase quantity past available stock", () => {
    let state = cartReducer(undefined, addToCart({ ...product, quantity: 2 }));
    state = cartReducer(state, increaseQuantity(product.id));

    expect(state.cartItems[0].quantity).toBe(2);
  });

  it("removes an item when its quantity is decreased from one", () => {
    let state = cartReducer(undefined, addToCart(product));
    state = cartReducer(state, decreaseQuantity(product.id));

    expect(state.cartItems).toEqual([]);
  });
});
