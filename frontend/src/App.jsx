import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Product from "./pages/Product";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import AdminProducts from "./pages/AdminProducts";
import { HelmetProvider } from "react-helmet-async";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loadCurrentUser } from "@/redux/authSlice";
import Signup from "./pages/Signup";
import { useSelector } from "react-redux";
import { loadAndMergeCart } from "@/redux/cartSlice";
import { loadAndMergeWishlist } from "@/redux/wishlistSlice";

function AdminRoute({ children }) {
  const user = useSelector((state) => state.auth.user);

  if (!user || user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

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
          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <AdminProducts />
              </AdminRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </HelmetProvider>
    </>
  );
}

export default App;
