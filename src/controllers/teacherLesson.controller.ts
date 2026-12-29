import { createLearnContentController } from "./learnContent.controller";
import { teacherLessonDefinition } from "../models/teacherLesson.model";
import { teacherLessonService } from "../services/teacherLesson.service";

export const teacherLessonController = createLearnContentController(
    teacherLessonDefinition,
    teacherLessonService,
    "Teacher lesson"
);
