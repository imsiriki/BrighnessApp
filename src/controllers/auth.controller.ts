
import { Request, Response, NextFunction } from "express";

import * as AuthService from "../services/auth.service.js";

const asyncHandler =
    (handler: (req: Request, res: Response) => Promise<any>) =>
        (req: Request, res: Response, next: NextFunction) => {
            Promise.resolve(handler(req, res)).catch(next);
        };

const success = (req: Request, res: Response, data: any) => {
    res.status(200).json({
        data,
        meta: {
            request_id: req.requestId
        }
    });
};

// 1. Request OTP
export const requestOtp = asyncHandler(async (req, res) => {
    const {
        email,
        device_id,
        platform,
        device_name
    } = req.body;

    if (!email) throw new Error("Email is required");

    const data = await AuthService.requestOtp(email, {
        device_id,
        platform,
        device_name
    });

    success(req, res, data);
});

// 2. Verify OTP
export const verifyOtp = asyncHandler(async (req, res) => {
    const { challenge_id, code } = req.body;

    if (!challenge_id || !code) {
        throw new Error("Challenge ID and OTP are required");
    }

    const data = await AuthService.verifyOtp(challenge_id, code);

    success(req, res, data);
});

// 3. Firebase Login
export const firebaseLogin = asyncHandler(async (req, res) => {
    const {
        firebase_id_token,
        device_id,
        platform,
        device_name
    } = req.body;

    if (!firebase_id_token || !device_id || !platform || !device_name) {
        throw new Error("All Firebase login fields are required");
    }

    const data = await AuthService.firebaseLogin(
        firebase_id_token,
        { device_id, platform, device_name }
    );

    success(req, res, data);
});

// 4. Register
export const registerUser = asyncHandler(async (req, res) => {
    const {
        registration_token,
        name,
        password,
        device_id,
        platform,
        device_name
    } = req.body;

    if (
        !registration_token ||
        !name ||
        !password ||
        !device_id ||
        !platform ||
        !device_name
    ) {
        throw new Error("All registration fields are required");
    }

    if (password.length < 8) {
        throw new Error("Password must contain at least 8 characters");
    }

    const data = await AuthService.registerUser({
        registration_token,
        name,
        password,
        device_id,
        platform,
        device_name
    });

    success(req, res, data);
});

// 5. Login
export const loginUser = asyncHandler(async (req, res) => {
    const {
        phone,
        email,
        password,
        device_id,
        platform,
        device_name
    } = req.body;

    if (
        !password ||
        !device_id ||
        !platform ||
        !device_name ||
        (!email && !phone)
    ) {
        throw new Error("Login fields are required");
    }

    const data = await AuthService.loginUser({
        phone,
        email,
        password,
        device_id,
        platform,
        device_name
    });

    success(req, res, data);
});

// 6. Forgot Password
export const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) throw new Error("Email is required");

    const data = await AuthService.forgotPassword(email);

    success(req, res, data);
});

// 7. Reset Password
export const resetPassword = asyncHandler(async (req, res) => {
    const { challenge_id, code, new_password } = req.body;

    if (!challenge_id || !code || !new_password) {
        throw new Error("All reset password fields are required");
    }

    if (new_password.length < 8) {
        throw new Error("Password must contain at least 8 characters");
    }

    const data = await AuthService.resetPassword(
        challenge_id,
        code,
        new_password
    );

    success(req, res, data);
});

// 8. Refresh Token
export const refreshToken = asyncHandler(async (req, res) => {
    const { refresh_token } = req.body;

    if (!refresh_token) throw new Error("Refresh token is required");

    const data = await AuthService.refreshAccessToken(refresh_token);

    success(req, res, data);
});

// 9. Logout
export const logoutUser = asyncHandler(async (req, res) => {
    const { refresh_token } = req.body;

    if (!refresh_token) throw new Error("Refresh token is required");

    const data = await AuthService.logoutUser(refresh_token);

    success(req, res, data);
});
