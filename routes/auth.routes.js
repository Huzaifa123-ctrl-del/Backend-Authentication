import express from "express";
import {
  login,
  register,
  // getMe,
  refreshToken,
  verifyEmail,
  logout,
  logoutAll,
} from "../controllers/auth.controller.js";

const auth = express.Router();

auth.post("/register", register);
auth.post("/login", login);
auth.post("/verify-email", verifyEmail);

// auth.get("/get-me", getMe);
auth.get("/refresh-token", refreshToken);

auth.post("/logout", logout);
auth.post("/logout-all", logoutAll);

export default auth;
