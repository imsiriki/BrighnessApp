
import {
    initializeApp,
    cert,
    getApps
} from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";

const firebaseApp = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(
                /\\n/g,
                "\n"
            )
        })
    });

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

export const firebaseAuth = getAuth(firebaseApp);
