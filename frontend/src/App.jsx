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

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadCurrentUser());
  }, [dispatch]);
  return (
    <>
      <HelmetProvider>
        <Routes>
          <Route index element={<Home />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
      </HelmetProvider>
    </>
  );
}

export default App;
