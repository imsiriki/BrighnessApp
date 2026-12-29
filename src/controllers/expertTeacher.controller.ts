import { createLearnContentController } from "./learnContent.controller";
import { expertTeacherDefinition } from "../models/expertTeacher.model";
import { expertTeacherService } from "../services/expertTeacher.service";

export const expertTeacherController = createLearnContentController(
    expertTeacherDefinition,
    expertTeacherService,
    "Expert teacher"
);
