
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";

import {
    initializeApp,
    cert,
    getApps,
    App
} from "firebase-admin/app";

import { getAuth, Auth } from "firebase-admin/auth";

// --------------------------------------------------
// 1. Load .env from project root
// --------------------------------------------------

const envPath = path.resolve(process.cwd(), ".env");

dotenv.config({
    path: envPath,
    override: false
});

console.log("Environment file:", envPath);

// --------------------------------------------------
// 2. Firebase Credential Configuration
// --------------------------------------------------

function getFirebaseCredential() {

    const serviceAccountPath =
        process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

    // Method 1: Local development - JSON file
    if (serviceAccountPath) {

        const fullPath = path.resolve(
            process.cwd(),
            serviceAccountPath
        );

        if (!fs.existsSync(fullPath)) {
            throw new Error(
                `Firebase service account file not found: ${fullPath}`
            );
        }

        const serviceAccount = JSON.parse(
            fs.readFileSync(fullPath, "utf-8")
        );

        console.log(
            "Firebase credentials loaded from service account file."
        );

        return cert(serviceAccount);
    }

    // Method 2: Production - Environment Variables
    const projectId =
        process.env.FIREBASE_PROJECT_ID?.trim();

    const clientEmail =
        process.env.FIREBASE_CLIENT_EMAIL?.trim();

    const privateKey =
        process.env.FIREBASE_PRIVATE_KEY
            ?.replace(/\\n/g, "\n")
            .trim();

    if (!projectId || !clientEmail || !privateKey) {

        const missing = [];

        if (!projectId) missing.push("FIREBASE_PROJECT_ID");
        if (!clientEmail) missing.push("FIREBASE_CLIENT_EMAIL");
        if (!privateKey) missing.push("FIREBASE_PRIVATE_KEY");

        throw new Error(
            `Missing Firebase configuration: ${missing.join(", ")}`
        );
    }

    console.log(
        "Firebase credentials loaded from environment variables."
    );

    return cert({
        projectId,
        clientEmail,
        privateKey
    });
}

// --------------------------------------------------
// 3. Initialize Firebase Admin SDK only once
// --------------------------------------------------

function initializeFirebase(): App {

    const existingApps = getApps();

    if (existingApps.length > 0) {
        return existingApps[0];
    }

    const app = initializeApp({
        credential: getFirebaseCredential()
    });

    console.log(
        "Firebase Admin SDK initialized successfully!"
    );

    return app;
}

export const firebaseApp = initializeFirebase();

// --------------------------------------------------
// 4. Firebase Authentication
// --------------------------------------------------

export const firebaseAuth: Auth = getAuth(firebaseApp);

// --------------------------------------------------
// 5. Environment Configuration Status
// --------------------------------------------------

console.log("Application Configuration:", {
    environment: process.env.NODE_ENV || "development",
    mongo: !!process.env.MONGODB_URI,
    jwtAccess: !!process.env.JWT_ACCESS_SECRET,
    jwtRefresh: !!process.env.JWT_REFRESH_SECRET,
    jwtRegister: !!process.env.JWT_REGISTER_SECRET,
    smtp: !!process.env.SMTP_USER,
    firebase: true
});
