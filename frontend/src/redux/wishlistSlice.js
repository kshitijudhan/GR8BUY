import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getWishlist, saveWishlist } from "@/lib/api";

const storedWishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");

const initialState = {
  wishlistItems: Array.isArray(storedWishlist)
    ? storedWishlist.filter(Boolean)
    : [],
  syncStatus: "idle",
  syncUserId: null,
};

export const loadAndMergeWishlist = createAsyncThunk(
  "wishlist/loadAndMergeWishlist",
  async (_, { getState, rejectWithValue }) => {
    try {
      const userId = getState().auth.user?.id;

      if (!userId) {
        throw new Error("You must be logged in to load your wishlist");
      }

      const serverWishlist = await getWishlist();
      const guestItems = getState().wishlist.wishlistItems;
      const savedOwnerId = localStorage.getItem("wishlistOwnerId");
      const itemsToMerge = savedOwnerId === null ? guestItems : [];

      const itemsById = new Map(
        serverWishlist.products.map((product) => [String(product.id), product]),
      );

      for (const product of itemsToMerge) {
        const key = String(product.id);

        if (!itemsById.has(key)) {
          itemsById.set(key, product);
        }
      }

      const mergedItems = [...itemsById.values()];

      await saveWishlist(mergedItems);
      localStorage.setItem("wishlistOwnerId", userId);

      return { items: mergedItems, userId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    addToWishlist: (state, action) => {
      const alreadyAdded = state.wishlistItems.some(
        (item) => item.id === action.payload.id,
      );

      if (!alreadyAdded) {
        state.wishlistItems.push(action.payload);
      }
    },

    removeFromwishlist: (state, action) => {
      state.wishlistItems = state.wishlistItems.filter(
        (item) => item.id !== action.payload,
      );
    },

    clearWishlist: (state) => {
      state.wishlistItems = [];
      state.syncStatus = "idle";
      state.syncUserId = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(loadAndMergeWishlist.pending, (state) => {
        state.syncStatus = "loading";
      })
      .addCase(loadAndMergeWishlist.fulfilled, (state, action) => {
        state.wishlistItems = action.payload.items;
        state.syncUserId = action.payload.userId;
        state.syncStatus = "ready";
      })
      .addCase(loadAndMergeWishlist.rejected, (state) => {
        state.syncStatus = "failed";
      });
  },
});

export const { addToWishlist, removeFromwishlist, clearWishlist } =
  wishlistSlice.actions;

export default wishlistSlice.reducer;
