import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { authCookieOptions } from "../config/auth.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const passwordPattern =
  /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=])(?=\S+$).{8,20}$/;

const registerUser = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !emailPattern.test(email.trim()) ||
    typeof password !== "string" ||
    !passwordPattern.test(password)
  ) {
    return res
      .status(400)
      .json({ message: "Please provide valid registration details" });
  }

  try {
    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    return res.status(201).json({
      message: "Account created",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    }

    if (error.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: "Registration details are invalid" });
    }

    console.error("Registration failed:", error);
    return res.status(500).json({ message: "Could not create account" });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "7d" },
    );

    res.cookie("token", token, {
      ...authCookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login failed:", error);
    return res.status(500).json({ message: "Could not log in" });
  }
};

const getCurrentUser = (req, res) => {
  const { _id, name, email, role } = req.user;

  return res.status(200).json({
    user: { id: _id, name, email, role },
  });
};

const logoutUser = (_req, res) => {
  res.clearCookie("token", authCookieOptions);
  return res.status(200).json({ message: "Logged out" });
};

export { registerUser, loginUser, getCurrentUser, logoutUser };
