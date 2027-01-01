import express from 'express';

import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./config/swagger";
import courseRoutes from "./routes/course.routes";
import {
    mobileTrendingSchoolRouter,
    adminTrendingSchoolRouter
} from "./routes/trendingSchool.routes";
import {
    mobileSubjectRouter,
    adminSubjectRouter
} from "./routes/subject.routes";
import {
    mobileExpertTeacherRouter,
    adminExpertTeacherRouter
} from "./routes/expertTeacher.routes";
import {
    mobileTeacherLessonRouter,
    adminTeacherLessonRouter
} from "./routes/teacherLesson.routes";
import {
    mobileRecommendedContentRouter,
    adminRecommendedContentRouter
} from "./routes/recommendedContent.routes";
import {
    mobileNotesRouter,
    adminNotesRouter
} from "./routes/notes.routes";
import {
    mobileRapidRevisionRouter,
    adminRapidRevisionRouter
} from "./routes/rapidRevision.routes";
import {
    mobilePyqRouter,
    adminPyqRouter
} from "./routes/pyq.routes";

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
app.use("/api/mobile/trending-schools", mobileTrendingSchoolRouter);
app.use("/api/admin/trending-schools", adminTrendingSchoolRouter);
app.use("/api/mobile/subjects", mobileSubjectRouter);
app.use("/api/admin/subjects", adminSubjectRouter);
app.use("/api/mobile/expert-teachers", mobileExpertTeacherRouter);
app.use("/api/admin/expert-teachers", adminExpertTeacherRouter);
app.use("/api/mobile/teacher-lessons", mobileTeacherLessonRouter);
app.use("/api/admin/teacher-lessons", adminTeacherLessonRouter);
app.use("/api/mobile/recommended-content", mobileRecommendedContentRouter);
app.use("/api/admin/recommended-content", adminRecommendedContentRouter);
app.use("/api/mobile/notes", mobileNotesRouter);
app.use("/api/admin/notes", adminNotesRouter);
app.use("/api/mobile/rapid-revision", mobileRapidRevisionRouter);
app.use("/api/admin/rapid-revision", adminRapidRevisionRouter);
app.use("/api/mobile/pyqs", mobilePyqRouter);
app.use("/api/admin/pyqs", adminPyqRouter);

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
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
app.use((
    err: unknown,
    req: express.Request,
    res: express.Response,
    _next: express.NextFunction
) => {
    console.error(err);

    const errorStatus =
        typeof err === "object" &&
        err !== null &&
        "status" in err &&
        typeof err.status === "number"
            ? err.status
            : 500;
    const status = errorStatus >= 400 && errorStatus <= 599 ? errorStatus : 500;
    const message =
        status < 500 && err instanceof Error
            ? err.message
            : "Internal server error";

    res.status(status).json({
        message,
        meta: { request_id: req.requestId }
    });
});

export default app;