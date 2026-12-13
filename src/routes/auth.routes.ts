
import { Router } from "express";

import {
    requestOtp,
    verifyOtp,
    firebaseLogin,
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword,
    refreshToken,
    logoutUser
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/otp/request", requestOtp);

router.post("/otp/verify", verifyOtp);

router.post("/firebase", firebaseLogin);

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/password/forgot", forgotPassword);

router.post("/password/reset", resetPassword);

router.post("/token/refresh", refreshToken);

router.post("/logout", logoutUser);

export default router;
