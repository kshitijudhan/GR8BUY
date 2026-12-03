import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

export const requireAuth = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: "Please log in" });
  }

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({ message: "Session is invalid or expired" });
  }

  try {
    const user = await User.findById(payload.userId);

    if (!user) {
      return res.status(401).json({ message: "Please log in" });
    }

    req.user = user;
    return next();
  } catch (error) {
    console.error("Could not verify session:", error);
    return res.status(500).json({ message: "Could not verify session" });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }

  return next();
};
