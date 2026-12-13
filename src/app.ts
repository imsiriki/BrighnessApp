import express from 'express';

import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./config/swagger";
import courseRoutes from "./routes/course.routes";



const app = express();

app.use(express.json());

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

export default app;