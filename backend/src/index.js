import "dotenv/config.js";
import express from "express";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";

const app = createApp(express);
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log("GR8BUY backend listening on", PORT);
    });
  })
  .catch((error) => {
    console.error("Could not start GR8BUY backend:", error);
    process.exitCode = 1;
  });

export default app;
