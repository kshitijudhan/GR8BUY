import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import { HelmetProvider } from "react-helmet-async";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loadCurrentUser } from "@/redux/authSlice";
import Signup from "./pages/Signup";
import { useSelector } from "react-redux";
import { loadAndMergeCart } from "@/redux/cartSlice";
import { loadAndMergeWishlist } from "@/redux/wishlistSlice";

function App() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const cartSyncStatus = useSelector((state) => state.cart.syncStatus);
  const sessionStatus = useSelector((state) => state.auth.sessionStatus);
  const wishlistSyncStatus = useSelector((state) => state.wishlist.syncStatus);

  useEffect(() => {
    dispatch(loadCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      dispatch(loadAndMergeCart());
      dispatch(loadAndMergeWishlist());
    }
  }, [user, dispatch]);

  const cartIsLoading = user && !["ready", "failed"].includes(cartSyncStatus);
  const wishlistIsLoading =
    user && !["ready", "failed"].includes(wishlistSyncStatus);

  if (sessionStatus !== "complete" || cartIsLoading || wishlistIsLoading) {
    return <p>Loading your account...</p>;
  }

  return (
    <>
      <HelmetProvider>
        <Routes>
          <Route index element={<Home />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </HelmetProvider>
    </>
  );
}

export default App;
