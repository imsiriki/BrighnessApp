
import { randomBytes, randomInt, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";

import { getDB } from "../config/db";
import { sendOtpEmail } from "../config/mail";
import { firebaseAuth } from "../config/firebase.js";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const REGISTER_SECRET = process.env.JWT_REGISTER_SECRET!;

type DeviceInfo = {
    device_id?: string;
    platform?: string;
    device_name?: string;
};

const hashValue = (value: string) =>
    createHash("sha256").update(value).digest("hex");

const maskEmail = (email: string) => {
    const [name, domain] = email.split("@");
    return `${name.slice(0, 2)}***@${domain}`;
};

const generateTokens = async (
    user: any,
    device: any
) => {
    const db = getDB();

    const accessToken = jwt.sign(
        { sub: user._id.toString(), email: user.email },
        ACCESS_SECRET,
        { expiresIn: 900 }
    );

    const refreshToken = randomBytes(48).toString("hex");

    await db.collection("refresh_tokens").insertOne({
        user_id: user._id,
        token_hash: hashValue(refreshToken),
        device_id: device.device_id,
        created_at: new Date(),
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    });

    await db.collection("devices").updateOne(
        {
            user_id: user._id,
            device_id: device.device_id
        },
        {
            $set: {
                platform: device.platform,
                device_name: device.device_name,
                last_active_at: new Date()
            }
        },
        { upsert: true }
    );

    return {
        result: "logged_in",
        access_token: accessToken,
        refresh_token: refreshToken,
        token_type: "Bearer",
        expires_in_seconds: 900,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone
        }
    };
};

// Verify and consume an OTP challenge
async function consumeOtp(
    challengeId: string,
    code: string,
    purpose: string | string[]
) {
    const db = getDB();

    const challenge = await db.collection("otp_challenges")
        .findOne({
            challenge_id: challengeId,
            purpose: Array.isArray(purpose) ? { $in: purpose } : purpose
        });

    if (!challenge || challenge.verified) {
        throw new Error("Invalid or already used OTP challenge");
    }

    if (challenge.expires_at <= new Date()) {
        throw new Error("OTP has expired");
    }

    if (challenge.attempts >= 5) {
        throw new Error("Maximum OTP attempts exceeded");
    }

    const valid = hashValue(code) === challenge.code_hash;

    if (!valid) {
        await db.collection("otp_challenges").updateOne(
            { _id: challenge._id },
            { $inc: { attempts: 1 } }
        );

        throw new Error("Invalid OTP");
    }

    await db.collection("otp_challenges").updateOne(
        { _id: challenge._id },
        { $set: { verified: true, verified_at: new Date() } }
    );

    return challenge;
}

// 1. POST /auth/otp/request
export async function requestOtp(email: string, device: DeviceInfo) {
    const db = getDB();

    email = email.toLowerCase().trim();

    const existingUser = await db.collection("users").findOne({ email });
    const isLogin = !!existingUser;

    if (existingUser && existingUser.status !== "active") {
        throw new Error("User account is inactive");
    }

    if (
        isLogin &&
        (!device.device_id || !device.platform || !device.device_name)
    ) {
        throw new Error(
            "Device ID, platform, and device name are required for OTP login"
        );
    }

    const code = randomInt(100000, 1000000).toString();
    const challengeId = `otp_${randomBytes(12).toString("hex")}`;

    const now = new Date();

    const challenge = {
        challenge_id: challengeId,
        email,
        code_hash: hashValue(code),
        purpose: isLogin ? "login" : "registration",
        ...(isLogin ? { device } : {}),
        expires_at: new Date(now.getTime() + 5 * 60 * 1000),
        resend_after: new Date(now.getTime() + 30 * 1000),
        attempts: 0,
        verified: false,
        created_at: now
    };

    await db.collection("otp_challenges").insertOne(challenge);

    try {
        await sendOtpEmail(email, code, isLogin ? "Login" : "Registration");
    } catch (error) {
        console.error("OTP email delivery failed:", error);

        await db.collection("otp_challenges").deleteOne({
            challenge_id: challengeId
        });

        throw new Error("Unable to send OTP email");
    }

    return {
        challenge_id: challengeId,
        destination: maskEmail(email),
        flow: isLogin ? "login" : "registration",
        expires_in_seconds: 300,
        resend_after_seconds: 30
    };
}

// 2. POST /auth/otp/verify
export async function verifyOtp(
    challengeId: string,
    code: string
) {
    const challenge = await consumeOtp(
        challengeId,
        code,
        ["login", "registration"]
    );

    const db = getDB();

    if (challenge.purpose === "login") {
        const user = await db.collection("users").findOne({
            email: challenge.email
        });

        if (!user || user.status !== "active") {
            throw new Error("User not found or inactive");
        }

        return generateTokens(user, challenge.device);
    }

    const existingUser = await db.collection("users").findOne({
        email: challenge.email
    });

    if (existingUser) {
        throw new Error("Email already registered. Please login.");
    }

    const registrationToken = jwt.sign(
        {
            email: challenge.email,
            purpose: "registration"
        },
        REGISTER_SECRET,
        { expiresIn: 600 }
    );

    return {
        result: "otp_verified",
        registration_token: registrationToken
    };
}

// 3. POST /auth/firebase
export async function firebaseLogin(
    firebaseIdToken: string,
    device: any
) {
    const decoded = await firebaseAuth.verifyIdToken(firebaseIdToken);

    if (!decoded.phone_number) {
        throw new Error("Firebase token has no verified phone number");
    }

    const db = getDB();

    let user = await db.collection("users").findOne({
        phone: decoded.phone_number
    });

    if (!user) {
        const newUser = {
            name: decoded.name || "User",
            phone: decoded.phone_number,
            auth_provider: "firebase",
            is_verified: true,
            status: "active",
            created_at: new Date(),
            updated_at: new Date()
        };

        const result = await db.collection("users").insertOne(newUser);
        user = {
            _id: result.insertedId,
            ...newUser
        };
    }

    if (user.status !== "active") {
        throw new Error("User account is inactive");
    }

    return generateTokens(user, device);
}

// 4. POST /auth/register
export async function registerUser(data: any) {
    const decoded = jwt.verify(
        data.registration_token,
        REGISTER_SECRET
    ) as jwt.JwtPayload;

    if (decoded.purpose !== "registration" || !decoded.email) {
        throw new Error("Invalid registration token");
    }

    const db = getDB();

    const existing = await db.collection("users").findOne({
        email: decoded.email
    });

    if (existing) {
        throw new Error("Email already registered");
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = {
        name: data.name,
        email: decoded.email,
        password_hash: passwordHash,
        auth_provider: "email",
        is_verified: true,
        status: "active",
        created_at: new Date(),
        updated_at: new Date()
    };

    const result = await db.collection("users").insertOne(user);

    const createdUser = {
        ...user,
        _id: result.insertedId
    };

    return generateTokens(createdUser, data);
}

// 5. POST /auth/login
export async function loginUser(data: any) {
    const db = getDB();

    if (!data.email && !data.phone) {
        throw new Error("Email or phone is required");
    }

    const query: any = {
        $or: [
            ...(data.email
                ? [{ email: data.email.toLowerCase().trim() }]
                : []),
            ...(data.phone ? [{ phone: data.phone }] : [])
        ]
    };

    const user = await db.collection("users").findOne(query);

    if (!user || !user.password_hash) {
        throw new Error("Invalid email/phone or password");
    }

    const validPassword = await bcrypt.compare(
        data.password,
        user.password_hash
    );

    if (!validPassword) {
        throw new Error("Invalid email/phone or password");
    }

    if (user.status !== "active") {
        throw new Error("User account is inactive");
    }

    return generateTokens(user, data);
}

// 6. POST /auth/password/forgot
export async function forgotPassword(email: string) {
    const db = getDB();

    email = email.toLowerCase().trim();

    const user = await db.collection("users").findOne({ email });

    if (!user) {
        // Avoid revealing whether the account exists.
        return {
            challenge_id: null,
            destination: maskEmail(email),
            expires_in_seconds: 300,
            resend_after_seconds: 30
        };
    }

    const code = randomInt(100000, 1000000).toString();
    const challengeId = `otp_${randomBytes(12).toString("hex")}`;
    const now = new Date();

    await db.collection("otp_challenges").insertOne({
        challenge_id: challengeId,
        email,
        code_hash: hashValue(code),
        purpose: "password_reset",
        expires_at: new Date(now.getTime() + 5 * 60 * 1000),
        resend_after: new Date(now.getTime() + 30 * 1000),
        attempts: 0,
        verified: false,
        created_at: now
    });

    try {
        await sendOtpEmail(email, code, "Password Reset");
    } catch {
        await db.collection("otp_challenges").deleteOne({
            challenge_id: challengeId
        });

        throw new Error("Unable to send OTP email");
    }

    return {
        challenge_id: challengeId,
        destination: maskEmail(email),
        expires_in_seconds: 300,
        resend_after_seconds: 30
    };
}

// 7. POST /auth/password/reset
export async function resetPassword(
    challengeId: string,
    code: string,
    newPassword: string
) {
    const challenge = await consumeOtp(
        challengeId,
        code,
        "password_reset"
    );

    const db = getDB();

    const passwordHash = await bcrypt.hash(newPassword, 12);

    const result = await db.collection("users").updateOne(
        { email: challenge.email },
        {
            $set: {
                password_hash: passwordHash,
                updated_at: new Date()
            }
        }
    );

    if (!result.matchedCount) {
        throw new Error("User not found");
    }

    // Revoke existing sessions after password reset.
    const user = await db.collection("users").findOne({
        email: challenge.email
    });

    if (user) {
        await db.collection("refresh_tokens").deleteMany({
            user_id: user._id
        });
    }

    return { password_changed: true };
}

// 8. POST /auth/token/refresh
export async function refreshAccessToken(refreshToken: string) {
    const db = getDB();

    const tokenHash = hashValue(refreshToken);

    const storedToken = await db.collection("refresh_tokens")
        .findOne({ token_hash: tokenHash });

    if (!storedToken || storedToken.expires_at <= new Date()) {
        throw new Error("Invalid or expired refresh token");
    }

    const user = await db.collection("users").findOne({
        _id: storedToken.user_id,
        status: "active"
    });

    if (!user) {
        throw new Error("User not found or inactive");
    }

    // Rotate refresh token.
    await db.collection("refresh_tokens").deleteOne({
        _id: storedToken._id
    });

    const accessToken = jwt.sign(
        { sub: user._id.toString(), email: user.email },
        ACCESS_SECRET,
        { expiresIn: 900 }
    );

    const newRefreshToken = randomBytes(48).toString("hex");

    await db.collection("refresh_tokens").insertOne({
        user_id: user._id,
        token_hash: hashValue(newRefreshToken),
        device_id: storedToken.device_id,
        created_at: new Date(),
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    });

    return {
        access_token: accessToken,
        refresh_token: newRefreshToken,
        token_type: "Bearer",
        expires_in_seconds: 900
    };
}

// 9. POST /auth/logout
export async function logoutUser(refreshToken: string) {
    const db = getDB();

    const result = await db.collection("refresh_tokens").deleteOne({
        token_hash: hashValue(refreshToken)
    });

    return {
        logged_out: result.deletedCount === 1
    };
}
