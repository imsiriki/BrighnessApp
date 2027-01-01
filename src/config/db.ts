// require('dotenv').config();
// //const { mongoose } = require('mongoose');
// import { MongoClient, Db  } from 'mongodb';

// let client: MongoClient | undefined;




// export async function connectToMongoDB() {
//     const dns = require('dns');
//     dns.setServers(['8.8.8.8']);

//     const uri = process.env.MONGODB_URI;
//     if (!uri) {
//         throw new Error('MONGODB_URI environment variable is required');
//     }

//     client = new MongoClient(uri);
//     await client.connect();
//     console.log("You successfully connected to MongoDB!");
//     return client;
// }

// // Call this only when your application terminates
// export async function disconnectFromMongoDB() {
//     if (client) {
//         await client.close();
//     }
// }



import "dotenv/config";

import dns from "node:dns";
import { MongoClient, Db } from "mongodb";

// MongoDB DNS configuration
dns.setServers(["8.8.8.8"]);

const MONGODB_URI = process.env.MONGODB_URI;
const DATABASE_NAME = "BrightnessAdminDataBase";

if (!MONGODB_URI) {
    throw new Error(
        "MONGODB_URI environment variable is required"
    );
}

// MongoDB client
let client: MongoClient | null = null;

// Database instance
let database: Db | null = null;

// Prevent multiple simultaneous connections
let connectionPromise: Promise<Db> | null = null;

/**
 * Connect to MongoDB
 */
export async function connectToMongoDB(): Promise<Db> {

    if (database) {
        return database;
    }

    if (connectionPromise) {
        return connectionPromise;
    }

    connectionPromise = (async () => {

        try {

            client = new MongoClient(MONGODB_URI!);

            await client.connect();

            database = client.db(DATABASE_NAME);

            console.log(
                "You successfully connected to MongoDB!"
            );

            // Create indexes for Authentication

            await database.collection("users").createIndex(
                { email: 1 },
                {
                    unique: true,
                    sparse: true
                }
            );

            await database.collection("otp_challenges").createIndex(
                { challenge_id: 1 },
                { unique: true }
            );

            await database.collection("otp_challenges").createIndex(
                { expires_at: 1 },
                { expireAfterSeconds: 0 }
            );

            await database.collection("refresh_tokens").createIndex(
                { token_hash: 1 },
                { unique: true }
            );

            await database.collection("refresh_tokens").createIndex(
                { expires_at: 1 },
                { expireAfterSeconds: 0 }
            );

            await database.collection("devices").createIndex(
                {
                    user_id: 1,
                    device_id: 1
                },
                { unique: true }
            );

            for (const collectionName of [
                "trending_schools",
                "learn_subjects",
                "expert_teachers",
                "teacher_lessons",
                "recommended_content",
                "note_subjects",
                "note_chapters",
                "rapid_revision_subjects",
                "rapid_revision_videos",
                "pyq_subjects",
                "pyq_chapters"
            ]) {
                await database.collection(collectionName).createIndex(
                    { status: 1, display_order: 1, _id: 1 },
                    { name: "status_display_order" }
                );
            }

            await database.collection("note_chapters").createIndex(
                { subject_id: 1, status: 1, display_order: 1 },
                { name: "subject_status_display_order" }
            );
            await database.collection("featured_notes").createIndex(
                { status: 1, display_order: 1, _id: 1 },
                { name: "status_display_order" }
            );
            await database.collection("featured_notes").createIndex(
                { chapter_id: 1 },
                {
                    unique: true,
                    partialFilterExpression: { status: "active" },
                    name: "unique_active_featured_chapter"
                }
            );
            await database.collection("rapid_revision_videos").createIndex(
                { subject_id: 1, status: 1, display_order: 1 },
                { name: "subject_status_display_order" }
            );
            await database.collection("rapid_revision_videos").createIndex(
                { chapter_title: "text", description: "text", keywords: "text" },
                { name: "rapid_revision_video_search" }
            );
            await database.collection("rapid_revision_featured").createIndex(
                { status: 1, display_order: 1, _id: 1 },
                { name: "status_display_order" }
            );
            await database.collection("rapid_revision_featured").createIndex(
                { video_id: 1 },
                {
                    unique: true,
                    partialFilterExpression: { status: "active" },
                    name: "unique_active_featured_video"
                }
            );
            await database.collection("pyq_chapters").createIndex(
                { subject_id: 1, status: 1, display_order: 1 },
                { name: "subject_status_display_order" }
            );
            await database.collection("pyq_questions").createIndex(
                { subject_id: 1, chapter_id: 1, year: -1, status: 1 },
                { name: "subject_chapter_year_status" }
            );
            await database.collection("pyq_questions").createIndex(
                { chapter_id: 1, status: 1, year: -1, display_order: 1 },
                { name: "chapter_status_year_order" }
            );
            await database.collection("pyq_questions").createIndex(
                { chapter_id: 1, year: 1, exam_type_key: 1, normalized_question: 1 },
                {
                    unique: true,
                    partialFilterExpression: { status: "active" },
                    name: "unique_active_pyq_question"
                }
            );
            await database.collection("pyq_exam_favorites").createIndex(
                { chapter_id: 1, status: 1, display_order: 1 },
                { name: "chapter_status_display_order" }
            );
            await database.collection("pyq_exam_favorites").createIndex(
                { chapter_id: 1, normalized_topic: 1 },
                {
                    unique: true,
                    partialFilterExpression: { status: "active" },
                    name: "unique_active_chapter_favorite"
                }
            );
            await database.collection("pyq_featured").createIndex(
                { status: 1, display_order: 1, _id: 1 },
                { name: "status_display_order" }
            );
            await database.collection("pyq_featured").createIndex(
                { question_id: 1 },
                {
                    unique: true,
                    partialFilterExpression: { status: "active" },
                    name: "unique_active_featured_question"
                }
            );

            console.log(
                "MongoDB indexes created successfully!"
            );

            return database;

        } catch (error) {

            console.error(
                "MongoDB connection failed:",
                error
            );

            if (client) {
                await client.close().catch(() => { });
            }

            client = null;
            database = null;

            throw error;

        } finally {

            connectionPromise = null;

        }

    })();

    return connectionPromise;
}

/**
 * Get existing MongoDB database instance
 */
export function getDB(): Db {

    if (!database) {
        throw new Error(
            "Database not connected. Call connectToMongoDB() first."
        );
    }

    return database;
}

/**
 * Disconnect MongoDB
 */
export async function disconnectFromMongoDB(): Promise<void> {

    if (client) {

        await client.close();

        client = null;
        database = null;

        console.log(
            "MongoDB disconnected successfully!"
        );
    }
}
