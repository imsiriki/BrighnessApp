import express from 'express';

import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./config/swagger";
import courseRoutes from "./routes/course.routes";

import { randomUUID } from "node:crypto";
import authRoutes from "./routes/auth.routes";

const app = express();

app.use(express.json());
app.use((req, res, next) => {
    req.requestId = `req_${randomUUID()}`;
    next();
});

// Authentication APIs
app.use("/api/auth", authRoutes);

app.use("/api-swager", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Course APIs
app.use("/api/courses", courseRoutes);

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'BrightnessAdmin API is running!'
    });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Application is healthy'
    });
});



// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Brightness Institute API is running"
    });
});


// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(err);

    res.status(400).json({
        error: {
            message: err.message || "Something went wrong"
        },
        meta: {
            request_id: req.requestId
        }
    });
});

export default app;