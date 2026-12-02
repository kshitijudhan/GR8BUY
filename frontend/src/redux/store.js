import { configureStore } from "@reduxjs/toolkit";
import cartReducer, {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} from "./cartSlice";
import currencyReducer from "./currencySlice";
import wishlistReducer from "./wishlistSlice";
import authReducer from "./authSlice";
import { saveCart } from "@/lib/api";

const cartMutationTypes = new Set([
  addToCart.type,
  removeFromCart.type,
  increaseQuantity.type,
  decreaseQuantity.type,
  clearCart.type,
]);

let cartSyncQueue = Promise.resolve();

const backendCartMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  if (!cartMutationTypes.has(action.type)) return result;

  const { auth, cart } = store.getState();

  if (
    !auth.user ||
    cart.syncStatus !== "ready" ||
    cart.syncUserId !== auth.user.id
  ) {
    return result;
  }

  const userId = auth.user.id;
  const items = cart.cartItems.map(({ id, quantity }) => ({ id, quantity }));

  cartSyncQueue = cartSyncQueue
    .catch(() => {})
    .then(() => {
      const currentState = store.getState();

      if (
        currentState.auth.user?.id !== userId ||
        currentState.cart.syncStatus !== "ready" ||
        currentState.cart.syncUserId !== userId
      ) {
        return;
      }

      return saveCart(items);
    })
    .catch((error) => console.error("Could not sync cart:", error));

  return result;
};

const localStorageMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  if (action.type.startsWith("cart/")) {
    const cartItems = store.getState().cart.cartItems;
    localStorage.setItem("cart", JSON.stringify(cartItems));
  } else if (action.type.startsWith("wishlist/")) {
    const wishlistItems = store.getState().wishlist.wishlistItems;
    localStorage.setItem("wishlist", JSON.stringify(wishlistItems));
  }

  return result;
};

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    currency: currencyReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      backendCartMiddleware,
      localStorageMiddleware,
    ),
});
