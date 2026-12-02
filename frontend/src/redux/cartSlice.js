import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getCart, saveCart } from "@/lib/api";

const initialState = {
  cartItems: JSON.parse(localStorage.getItem("cart")) || [],
  syncStatus: "idle",
  syncUserId: null,
};

export const loadAndMergeCart = createAsyncThunk(
  "cart/loadAndMergeCart",
  async (_, { getState, rejectWithValue }) => {
    try {
      const userId = getState().auth.user?.id;

      if (!userId) {
        throw new Error("You must be logged in to load your cart");
      }

      const serverCart = await getCart();
      const guestItems = getState().cart.cartItems;
      const savedOwnerId = localStorage.getItem("cartOwnerId");

      // Only merge an unowned guest cart. Never merge a cart already
      // associated with any account.
      const itemsToMerge = savedOwnerId === null ? guestItems : [];

      const itemsById = new Map(
        serverCart.items.map((item) => [String(item.id), { ...item }]),
      );

      for (const guestItem of itemsToMerge) {
        const key = String(guestItem.id);
        const serverItem = itemsById.get(key);

        if (serverItem) {
          serverItem.quantity = Math.min(
            serverItem.stock,
            serverItem.quantity + guestItem.quantity,
          );
        } else if (guestItem.stock > 0) {
          itemsById.set(key, { ...guestItem });
        }
      }

      const mergedItems = [...itemsById.values()].filter(
        (item) => item.quantity > 0,
      );

      await saveCart(mergedItems);
      localStorage.setItem("cartOwnerId", userId);

      return { items: mergedItems, userId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { id, quantity } = action.payload;
      const quantityToAdd = quantity || 1;
      const existingItem = state.cartItems.find((item) => item.id === id);

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantityToAdd;

        if (newQuantity <= existingItem.stock) {
          existingItem.quantity = newQuantity;
        }
      } else if (quantityToAdd <= action.payload.stock) {
        state.cartItems.push({
          ...action.payload,
          quantity: quantityToAdd,
        });
      }
    },

    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.id !== action.payload,
      );
    },

    increaseQuantity: (state, action) => {
      const existingItem = state.cartItems.find(
        (item) => item.id === action.payload,
      );

      if (existingItem && existingItem.quantity < existingItem.stock) {
        existingItem.quantity++;
      }
    },

    decreaseQuantity: (state, action) => {
      const existingItem = state.cartItems.find(
        (item) => item.id === action.payload,
      );

      if (!existingItem) return;

      if (existingItem.quantity <= 1) {
        state.cartItems = state.cartItems.filter(
          (item) => item.id !== action.payload,
        );
      } else {
        existingItem.quantity--;
      }
    },

    clearCart: (state) => {
      state.cartItems = [];
      state.syncStatus = "idle";
      state.syncUserId = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(loadAndMergeCart.pending, (state) => {
        state.syncStatus = "loading";
      })
      .addCase(loadAndMergeCart.fulfilled, (state, action) => {
        state.cartItems = action.payload.items;
        state.syncUserId = action.payload.userId;
        state.syncStatus = "ready";
      })
      .addCase(loadAndMergeCart.rejected, (state) => {
        state.syncStatus = "failed";
      });
  },
});

export const {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
