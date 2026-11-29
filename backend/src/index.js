import "dotenv/config.js";
import express from "express";
import { connectDB } from "./config/db.js";
import productRoutes from "./routes/product.routes.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();
const PORT = process.env.PORT || 5000;
(async () => {
  await connectDB();

  app.use(express.json());

  app.use("/api/auth", authRoutes);

  app.use("/api/products", productRoutes);

  app.listen(PORT, () => {
    console.log("Your current projeect runs on,", PORT);
  });
})();
