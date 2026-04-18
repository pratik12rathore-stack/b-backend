import express from "express";
import {
  register,
  verifyOtp,
  loginWithOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  changePassword,
} from "../Controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/verifyOtp", verifyOtp);
router.post("/loginWithOtp", loginWithOtp);

router.post("/resendOtp", resendOtp);
router.post("/forgotPassword", forgotPassword);
router.post("/resetPassword", resetPassword);
router.post("/changePassword", changePassword);
// router.get("/profile", authMiddleware, getProfile);
// router.post("/logout", authMiddleware, logout);
export default router;