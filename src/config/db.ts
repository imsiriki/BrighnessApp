require('dotenv').config();
//const { mongoose } = require('mongoose');
import { MongoClient } from 'mongodb';

let client: MongoClient | undefined;


export async function connectToMongoDB() {
    const dns = require('dns');
    dns.setServers(['8.8.8.8']);

    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI environment variable is required');
    }

    client = new MongoClient(uri);
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
    if (client) {
        await client.close();
    }
}