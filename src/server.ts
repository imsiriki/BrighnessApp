
import 'dotenv/config';


import app from './app.js';
import { connectToMongoDB } from './config/db.js';

const PORT = process.env.PORT || 3000;

const startServer = async (): Promise<void> => {
    try {
        // Connect to MongoDB first
        await connectToMongoDB();

        // Start Express server
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Application startup failed:', error);
        process.exit(1);
    }
};

startServer();
