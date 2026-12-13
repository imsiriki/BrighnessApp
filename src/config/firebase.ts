
// import {
//     initializeApp,
//     cert,
//     getApps
// } from "firebase-admin/app";

// import { getAuth } from "firebase-admin/auth";

// const firebaseApp = getApps().length
//     ? getApps()[0]
//     : initializeApp({
//         credential: cert({
//             projectId: process.env.FIREBASE_PROJECT_ID,
//             clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
//             privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(
//                 /\\n/g,
//                 "\n"
//             )
//         })
//     });

// console.log({
//     mongo: !!process.env.MONGODB_URI,
//     jwtAccess: !!process.env.JWT_ACCESS_SECRET,
//     jwtRegister: !!process.env.JWT_REGISTER_SECRET,
//     smtp: !!process.env.SMTP_USER,
//     firebase: !!process.env.FIREBASE_PROJECT_ID
// });


// console.log("JWT Configuration:", {
//     access: !!process.env.JWT_ACCESS_SECRET,
//     refresh: !!process.env.JWT_REFRESH_SECRET,
//     register: !!process.env.JWT_REGISTER_SECRET
// });

// export const firebaseAuth = getAuth(firebaseApp);



import "dotenv/config";

import {
    initializeApp,
    cert,
    getApps
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Firebase service account JSON path
const serviceAccountPath =
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

if (!serviceAccountPath) {
    throw new Error(
        "FIREBASE_SERVICE_ACCOUNT_PATH is missing in .env"
    );
}

// Read Firebase credentials
const serviceAccount = JSON.parse(
    readFileSync(
        resolve(process.cwd(), serviceAccountPath),
        "utf-8"
    )
);

// Initialize Firebase only once
const firebaseApp = getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount)
    });

console.log("Firebase Admin SDK connected successfully!");

console.log({
    mongo: !!process.env.MONGODB_URI,
    jwtAccess: !!process.env.JWT_ACCESS_SECRET,
    jwtRegister: !!process.env.JWT_REGISTER_SECRET,
    smtp: !!process.env.SMTP_USER,
    firebase: !!process.env.FIREBASE_PROJECT_ID
});


console.log("JWT Configuration:", {
    access: !!process.env.JWT_ACCESS_SECRET,
    refresh: !!process.env.JWT_REFRESH_SECRET,
    register: !!process.env.JWT_REGISTER_SECRET
});


// Export Firebase Authentication
export const firebaseAuth = getAuth(firebaseApp);
