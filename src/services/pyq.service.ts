import { Document, ObjectId } from "mongodb";
import { connectToMongoDB } from "../config/db";
import {
    PyqChapterInput,
    PyqExamFavoriteInput,
    PyqFeaturedInput,
    PyqQuestionBatchInput,
    PyqQuestionUpdateInput,
    PyqSubjectInput
} from "../models/pyq.model";

const PAGE_SIZE_MAX = 100;

function serialize<T extends Document>(record: T) {
    const { _id, ...fields } = record;
    return { id: _id.toString(), ...fields };
}

function pageResult<T>(data: T[], page: number, pageSize: number, total: number) {
    return {
        data,
        pagination: {
            page,
            page_size: pageSize,
            total,
            total_pages: Math.ceil(total / pageSize)
        }
    };
}

function escapedSearch(value: string) {
    return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function favoriteRecord(record: Document) {
    return {
        id: record._id.toString(),
        chapter_id: record.chapter_id.toString(),
        topic: record.topic,
        display_order: record.display_order,
        status: record.status,
        created_at: record.created_at,
        updated_at: record.updated_at
    };
}

function questionRecord(record: Document, chapter: Document, subject: Document) {
    const {
        _id,
        normalized_question: _normalizedQuestion,
        exam_type_key: _examTypeKey,
        ...fields
    } = record;
    return {
        id: _id.toString(),
        ...fields,
        subject_id: record.subject_id.toString(),
        chapter_id: record.chapter_id.toString(),
        subject: { id: subject._id.toString(), name: subject.name, icon: subject.icon },
        chapter: { id: chapter._id.toString(), chapter_title: chapter.chapter_title },
        status: record.status
    };
}

export const pyqService = {
    async activeSubjectIds() {
        const db = await connectToMongoDB();
        return (await db.collection("pyq_subjects")
            .find({ status: "active" }, { projection: { _id: 1 } })
            .toArray()).map(subject => subject._id);
    },

    async activeChapterIds() {
        const db = await connectToMongoDB();
        const subjectIds = await this.activeSubjectIds();
        return (await db.collection("pyq_chapters")
            .find({ status: "active", subject_id: { $in: subjectIds } }, { projection: { _id: 1 } })
            .toArray()).map(chapter => chapter._id);
    },

    async listSubjects() {
        const db = await connectToMongoDB();
        const subjects = await db.collection("pyq_subjects")
            .find({ status: "active" })
            .sort({ display_order: 1, _id: 1 })
            .toArray();
        return subjects.map(serialize);
    },

    async listChapters(options: {
        page: number;
        pageSize: number;
        subjectId?: string;
        keyword?: string;
    }) {
        const db = await connectToMongoDB();
        const subjects = await db.collection("pyq_subjects")
            .find({ status: "active" }, { projection: { _id: 1, name: 1 } })
            .toArray();
        const visibleSubjectIds = subjects.map(subject => subject._id);
        const filter: Document = {
            status: "active",
            subject_id: { $in: visibleSubjectIds }
        };
        if (options.subjectId) {
            const subjectIsActive = visibleSubjectIds.some(subjectId =>
                subjectId.equals(new ObjectId(options.subjectId))
            );
            if (!subjectIsActive) return pageResult([], options.page, options.pageSize, 0);
            filter.subject_id = new ObjectId(options.subjectId);
        }
        if (options.keyword) {
            const keyword = escapedSearch(options.keyword);
            const matchingSubjectIds = subjects
                .filter(subject => keyword.test(subject.name))
                .map(subject => subject._id);
            const matchingFavoriteChapterIds = (await db.collection("pyq_exam_favorites")
                .find({ status: "active", topic: keyword }, { projection: { chapter_id: 1 } })
                .toArray()).map(favorite => favorite.chapter_id);
            filter.$or = [
                { chapter_title: keyword },
                { description: keyword },
                { subject_id: { $in: matchingSubjectIds } },
                { _id: { $in: matchingFavoriteChapterIds } }
            ];
        }

        const skip = (options.page - 1) * options.pageSize;
        const [chapters, total] = await Promise.all([
            db.collection("pyq_chapters").find(filter)
                .sort({ display_order: 1, _id: 1 })
                .skip(skip)
                .limit(options.pageSize)
                .toArray(),
            db.collection("pyq_chapters").countDocuments(filter)
        ]);
        return pageResult(
            await this.withChapterDetails(chapters),
            options.page,
            options.pageSize,
            total
        );
    },

    async getChapter(id: string) {
        const db = await connectToMongoDB();
        const chapter = await db.collection("pyq_chapters").findOne({
            _id: new ObjectId(id),
            status: "active"
        });
        if (!chapter) return null;
        const subject = await db.collection("pyq_subjects").findOne({
            _id: chapter.subject_id,
            status: "active"
        });
        if (!subject) return null;
        const [details] = await this.withChapterDetails([chapter]);
        return details ?? null;
    },

    async listChapterQuestions(id: string, options: {
        page: number;
        pageSize: number;
        year?: number;
        examType?: string;
        marks?: number;
        questionType?: string;
    }) {
        const db = await connectToMongoDB();
        const chapter = await db.collection("pyq_chapters").findOne({
            _id: new ObjectId(id),
            status: "active"
        });
        if (!chapter) return null;
        const subject = await db.collection("pyq_subjects").findOne({
            _id: chapter.subject_id,
            status: "active"
        });
        if (!subject) return null;

        const filter: Document = {
            chapter_id: chapter._id,
            subject_id: subject._id,
            status: "active"
        };
        if (options.year !== undefined) filter.year = options.year;
        if (options.examType) filter.exam_type = options.examType;
        if (options.marks !== undefined) filter.marks = options.marks;
        if (options.questionType) filter.question_type = options.questionType;
        const skip = (options.page - 1) * options.pageSize;
        const [questions, total] = await Promise.all([
            db.collection("pyq_questions").find(filter)
                .sort({ year: -1, display_order: 1, _id: 1 })
                .skip(skip)
                .limit(options.pageSize)
                .toArray(),
            db.collection("pyq_questions").countDocuments(filter)
        ]);
        return pageResult(
            questions.map(question => questionRecord(question, chapter, subject)),
            options.page,
            options.pageSize,
            total
        );
    },

    async getQuestion(id: string) {
        const db = await connectToMongoDB();
        const question = await db.collection("pyq_questions").findOne({
            _id: new ObjectId(id),
            status: "active"
        });
        if (!question) return null;
        const chapter = await db.collection("pyq_chapters").findOne({
            _id: question.chapter_id,
            status: "active"
        });
        if (!chapter) return null;
        const subject = await db.collection("pyq_subjects").findOne({
            _id: question.subject_id,
            status: "active"
        });
        return subject && chapter.subject_id.equals(subject._id)
            ? questionRecord(question, chapter, subject)
            : null;
    },

    async listFeatured(page: number, pageSize: number) {
        const db = await connectToMongoDB();
        const chapterIds = await this.activeChapterIds();
        const questions = await db.collection("pyq_questions").find(
            { chapter_id: { $in: chapterIds }, status: "active" },
            { projection: { _id: 1 } }
        ).toArray();
        const questionIds = questions.map(question => question._id);
        const filter = { status: "active", question_id: { $in: questionIds } };
        const skip = (page - 1) * pageSize;
        const [featured, total] = await Promise.all([
            db.collection("pyq_featured").find(filter)
                .sort({ display_order: 1, _id: 1 })
                .skip(skip)
                .limit(pageSize)
                .toArray(),
            db.collection("pyq_featured").countDocuments(filter)
        ]);
        const records = await db.collection("pyq_questions")
            .find({ _id: { $in: featured.map(item => item.question_id) }, status: "active" })
            .toArray();
        const questionsWithContext = await this.withQuestionContext(records);
        const byId = new Map(questionsWithContext.map(question => [question.id, question]));
        const data = featured.flatMap(item => {
            const question = byId.get(item.question_id.toString());
            return question ? [{ ...question, featured_id: item._id.toString() }] : [];
        });
        return pageResult(data, page, pageSize, total);
    },

    async search(keyword: string, page: number, pageSize: number) {
        const db = await connectToMongoDB();
        const [chapters, chapterIds, subjects] = await Promise.all([
            this.listChapters({ page, pageSize, keyword }),
            this.activeChapterIds(),
            db.collection("pyq_subjects")
                .find({ status: "active" }, { projection: { _id: 1, name: 1 } })
                .toArray()
        ]);
        const chapterSubjectIds = new Set(subjects.map(subject => subject._id.toString()));
        const activeChapterDocs = await db.collection("pyq_chapters").find(
            { _id: { $in: chapterIds }, status: "active" },
            { projection: { _id: 1, subject_id: 1 } }
        ).toArray();
        const visibleChapterIds = activeChapterDocs
            .filter(chapter => chapterSubjectIds.has(chapter.subject_id.toString()))
            .map(chapter => chapter._id);
        const expression = escapedSearch(keyword);
        const matchingSubjectIds = subjects
            .filter(subject => expression.test(subject.name))
            .map(subject => subject._id);
        const questionFilter = {
            chapter_id: { $in: visibleChapterIds },
            status: "active",
            $or: [
                { question_text: expression },
                { exam_type: expression },
                { question_type: expression },
                { options: expression },
                { subject_id: { $in: matchingSubjectIds } }
            ]
        };
        const skip = (page - 1) * pageSize;
        const [questions, questionTotal] = await Promise.all([
            db.collection("pyq_questions").find(questionFilter)
                .sort({ year: -1, display_order: 1, _id: 1 })
                .skip(skip)
                .limit(pageSize)
                .toArray(),
            db.collection("pyq_questions").countDocuments(questionFilter)
        ]);
        return {
            data: {
                chapters: chapters.data,
                questions: await this.withQuestionContext(questions)
            },
            pagination: {
                chapters: chapters.pagination,
                questions: {
                    page,
                    page_size: pageSize,
                    total: questionTotal,
                    total_pages: Math.ceil(questionTotal / pageSize)
                }
            }
        };
    },

    async listYears() {
        const db = await connectToMongoDB();
        const chapterIds = await this.activeChapterIds();
        const values = await db.collection("pyq_questions").distinct("year", {
            chapter_id: { $in: chapterIds },
            status: "active"
        });
        const years = values.filter((year): year is number =>
            typeof year === "number" && Number.isInteger(year)
        ).sort((left, right) => right - left);
        return {
            years,
            range: years.length
                ? { from_year: Math.min(...years), to_year: Math.max(...years) }
                : null
        };
    },

    async createSubject(input: PyqSubjectInput) {
        const db = await connectToMongoDB();
        const now = new Date();
        const record = { ...input, created_at: now, updated_at: now };
        const result = await db.collection("pyq_subjects").insertOne(record);
        return { id: result.insertedId.toString(), ...record };
    },

    async updateSubject(id: string, input: Partial<PyqSubjectInput>) {
        const db = await connectToMongoDB();
        const result = await db.collection("pyq_subjects").updateOne(
            { _id: new ObjectId(id) },
            { $set: { ...input, updated_at: new Date() } }
        );
        if (!result.matchedCount) return null;
        const record = await db.collection("pyq_subjects").findOne({ _id: new ObjectId(id) });
        return record ? serialize(record) : null;
    },

    async deactivateSubject(id: string) {
        return this.updateSubject(id, { status: "inactive" });
    },

    async createChapter(input: PyqChapterInput) {
        const db = await connectToMongoDB();
        const subject = await db.collection("pyq_subjects").findOne({
            _id: new ObjectId(input.subject_id),
            status: "active"
        });
        if (!subject) return { error: "subject_not_found" as const };
        const { subject_id, exam_favorites, ...fields } = input;
        const now = new Date();
        const record = {
            ...fields,
            subject_id: new ObjectId(subject_id),
            created_at: now,
            updated_at: now
        };
        const result = await db.collection("pyq_chapters").insertOne(record);
        if (exam_favorites?.length) {
            await this.replaceChapterFavorites(result.insertedId, exam_favorites);
        }
        const chapter = await db.collection("pyq_chapters").findOne({ _id: result.insertedId });
        const [data] = chapter ? await this.withChapterDetails([chapter], true) : [];
        return { data };
    },

    async updateChapter(id: string, input: Partial<PyqChapterInput>) {
        const db = await connectToMongoDB();
        if (input.subject_id) {
            const subject = await db.collection("pyq_subjects").findOne({
                _id: new ObjectId(input.subject_id),
                status: "active"
            });
            if (!subject) return { error: "subject_not_found" as const };
        }
        const { subject_id, exam_favorites, ...fields } = input;
        const updates: Document = { ...fields, updated_at: new Date() };
        if (subject_id) updates.subject_id = new ObjectId(subject_id);
        const result = await db.collection("pyq_chapters").updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );
        if (!result.matchedCount) return { data: null };
        if (subject_id) {
            await db.collection("pyq_questions").updateMany(
                { chapter_id: new ObjectId(id) },
                { $set: { subject_id: new ObjectId(subject_id), updated_at: new Date() } }
            );
        }
        if (exam_favorites) await this.replaceChapterFavorites(new ObjectId(id), exam_favorites);
        const chapter = await db.collection("pyq_chapters").findOne({ _id: new ObjectId(id) });
        const [data] = chapter ? await this.withChapterDetails([chapter], true) : [];
        return { data: data ?? null };
    },

    async deactivateChapter(id: string) {
        const db = await connectToMongoDB();
        const result = await db.collection("pyq_chapters").updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: "inactive", updated_at: new Date() } }
        );
        return result.matchedCount > 0;
    },

    async createQuestionBatch(input: PyqQuestionBatchInput) {
        const db = await connectToMongoDB();
        const subjectId = new ObjectId(input.subject_id);
        const chapterId = new ObjectId(input.chapter_id);
        const [subject, chapter] = await Promise.all([
            db.collection("pyq_subjects").findOne({ _id: subjectId, status: "active" }),
            db.collection("pyq_chapters").findOne({ _id: chapterId, status: "active" })
        ]);
        if (!subject) return { error: "subject_not_found" as const };
        if (!chapter || !chapter.subject_id.equals(subjectId)) return { error: "chapter_not_found" as const };

        const signatureSet = new Set<string>();
        for (const question of input.questions) {
            const signature = `${question.question_text.trim().toLowerCase()}\u0000${input.exam_type.trim().toLowerCase()}`;
            if (signatureSet.has(signature)) return { error: "duplicate_question" as const };
            signatureSet.add(signature);
        }
        const duplicate = await db.collection("pyq_questions").findOne({
            chapter_id: chapterId,
            year: input.year,
            exam_type_key: input.exam_type.trim().toLowerCase(),
            normalized_question: { $in: input.questions.map(question => question.question_text.trim().toLowerCase()) },
            status: "active"
        });
        if (duplicate) return { error: "duplicate_question" as const };

        const now = new Date();
        const records = input.questions.map(question => ({
            ...question,
            subject_id: subjectId,
            chapter_id: chapterId,
            year: input.year,
            exam_type: input.exam_type,
            exam_type_key: input.exam_type.trim().toLowerCase(),
            normalized_question: question.question_text.trim().toLowerCase(),
            created_at: now,
            updated_at: now
        }));
        const inserted = await db.collection("pyq_questions").insertMany(records);
        const insertedIds = Object.values(inserted.insertedIds);
        const created = await db.collection("pyq_questions")
            .find({ _id: { $in: insertedIds } })
            .sort({ display_order: 1, _id: 1 })
            .toArray();
        return { data: await this.withQuestionContext(created) };
    },

    async updateQuestion(id: string, input: PyqQuestionUpdateInput) {
        const db = await connectToMongoDB();
        const collection = db.collection("pyq_questions");
        const previous = await collection.findOne({ _id: new ObjectId(id) });
        if (!previous) return { data: null };
        const subjectId = input.subject_id ? new ObjectId(input.subject_id) : previous.subject_id;
        const chapterId = input.chapter_id ? new ObjectId(input.chapter_id) : previous.chapter_id;
        const requiresActiveParent =
            input.subject_id !== undefined ||
            input.chapter_id !== undefined ||
            input.status === "active";
        const subjectFilter: Document = { _id: subjectId };
        const chapterFilter: Document = { _id: chapterId };
        if (requiresActiveParent) {
            subjectFilter.status = "active";
            chapterFilter.status = "active";
        }
        const [subject, chapter] = await Promise.all([
            db.collection("pyq_subjects").findOne(subjectFilter),
            db.collection("pyq_chapters").findOne(chapterFilter)
        ]);
        if (!subject) return { error: "subject_not_found" as const };
        if (!chapter || !chapter.subject_id.equals(subjectId)) return { error: "chapter_not_found" as const };

        const year = input.year ?? previous.year;
        const examType = input.exam_type ?? previous.exam_type;
        const questionText = input.question_text ?? previous.question_text;
        const nextStatus = input.status ?? previous.status;
        if (nextStatus === "active") {
            const duplicate = await collection.findOne({
                _id: { $ne: previous._id },
                chapter_id: chapterId,
                year,
                exam_type_key: examType.trim().toLowerCase(),
                normalized_question: questionText.trim().toLowerCase(),
                status: "active"
            });
            if (duplicate) return { error: "duplicate_question" as const };
        }

        const updates: Document = {
            ...input,
            subject_id: subjectId,
            chapter_id: chapterId,
            year,
            exam_type: examType,
            exam_type_key: examType.trim().toLowerCase(),
            normalized_question: questionText.trim().toLowerCase(),
            updated_at: new Date()
        };
        await collection.updateOne({ _id: previous._id }, { $set: updates });
        if (nextStatus === "inactive") {
            await db.collection("pyq_featured").updateMany(
                { question_id: previous._id, status: "active" },
                { $set: { status: "inactive", updated_at: new Date() } }
            );
        }
        const updated = await collection.findOne({ _id: previous._id });
        return { data: updated ? questionRecord(updated, chapter, subject) : null };
    },

    async deactivateQuestion(id: string) {
        const db = await connectToMongoDB();
        const questionId = new ObjectId(id);
        const result = await db.collection("pyq_questions").updateOne(
            { _id: questionId },
            { $set: { status: "inactive", updated_at: new Date() } }
        );
        if (!result.matchedCount) return false;
        await db.collection("pyq_featured").updateMany(
            { question_id: questionId, status: "active" },
            { $set: { status: "inactive", updated_at: new Date() } }
        );
        return true;
    },

    async createFavorite(input: PyqExamFavoriteInput) {
        const db = await connectToMongoDB();
        const chapter = await db.collection("pyq_chapters").findOne({
            _id: new ObjectId(input.chapter_id),
            status: "active"
        });
        if (!chapter || !await db.collection("pyq_subjects").findOne({
            _id: chapter.subject_id,
            status: "active"
        })) return { error: "chapter_not_found" as const };
        const { chapter_id, ...fields } = input;
        const now = new Date();
        const record = {
            ...fields,
            chapter_id: new ObjectId(chapter_id),
            normalized_topic: input.topic.trim().toLowerCase(),
            created_at: now,
            updated_at: now
        };
        const result = await db.collection("pyq_exam_favorites").insertOne(record);
        return { data: favoriteRecord({ _id: result.insertedId, ...record }) };
    },

    async updateFavorite(id: string, input: Partial<PyqExamFavoriteInput>) {
        const db = await connectToMongoDB();
        const collection = db.collection("pyq_exam_favorites");
        const previous = await collection.findOne({ _id: new ObjectId(id) });
        if (!previous) return { data: null };
        const chapterId = input.chapter_id ? new ObjectId(input.chapter_id) : previous.chapter_id;
        if (input.chapter_id || input.status === "active") {
            const chapter = await db.collection("pyq_chapters").findOne({
                _id: chapterId,
                status: "active"
            });
            if (!chapter || !await db.collection("pyq_subjects").findOne({
                _id: chapter.subject_id,
                status: "active"
            })) return { error: "chapter_not_found" as const };
        }
        const updates: Document = { ...input, updated_at: new Date() };
        if (input.chapter_id) updates.chapter_id = chapterId;
        if (input.topic) updates.normalized_topic = input.topic.trim().toLowerCase();
        await collection.updateOne({ _id: previous._id }, { $set: updates });
        const updated = await collection.findOne({ _id: previous._id });
        return { data: updated ? favoriteRecord(updated) : null };
    },

    async deactivateFavorite(id: string) {
        const db = await connectToMongoDB();
        const result = await db.collection("pyq_exam_favorites").updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: "inactive", updated_at: new Date() } }
        );
        return result.matchedCount > 0;
    },

    async createFeatured(input: PyqFeaturedInput) {
        const db = await connectToMongoDB();
        const question = await this.getQuestion(input.question_id);
        if (!question || question.status !== "active") return { error: "question_not_found" as const };
        const { question_id, ...fields } = input;
        const now = new Date();
        const record = {
            ...fields,
            question_id: new ObjectId(question_id),
            created_at: now,
            updated_at: now
        };
        const result = await db.collection("pyq_featured").insertOne(record);
        return { data: { id: result.insertedId.toString(), ...record, question_id } };
    },

    async updateFeatured(id: string, input: Partial<PyqFeaturedInput>) {
        const db = await connectToMongoDB();
        const collection = db.collection("pyq_featured");
        const previous = await collection.findOne({ _id: new ObjectId(id) });
        if (!previous) return { data: null };
        const questionId = input.question_id ? new ObjectId(input.question_id) : previous.question_id;
        if (input.question_id || input.status === "active") {
            const question = await this.getQuestion(questionId.toString());
            if (!question) return { error: "question_not_found" as const };
        }
        const updates: Document = { ...input, updated_at: new Date() };
        if (input.question_id) updates.question_id = questionId;
        await collection.updateOne({ _id: previous._id }, { $set: updates });
        const updated = await collection.findOne({ _id: previous._id });
        if (!updated) return { data: null };
        return {
            data: {
                ...serialize(updated),
                question_id: updated.question_id.toString()
            }
        };
    },

    async deactivateFeatured(id: string) {
        const db = await connectToMongoDB();
        const result = await db.collection("pyq_featured").updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: "inactive", updated_at: new Date() } }
        );
        return result.matchedCount > 0;
    },

    async replaceChapterFavorites(chapterId: ObjectId, topics: string[]) {
        const db = await connectToMongoDB();
        const collection = db.collection("pyq_exam_favorites");
        await collection.updateMany(
            { chapter_id: chapterId, status: "active" },
            { $set: { status: "inactive", updated_at: new Date() } }
        );
        if (!topics.length) return;
        const now = new Date();
        await collection.insertMany(topics.map((topic, index) => ({
            chapter_id: chapterId,
            topic,
            normalized_topic: topic.trim().toLowerCase(),
            display_order: index,
            status: "active",
            created_at: now,
            updated_at: now
        })));
    },

    async withChapterDetails(chapters: Document[], includeInactiveSubjects = false) {
        if (!chapters.length) return [];
        const db = await connectToMongoDB();
        const chapterIds = chapters.map(chapter => chapter._id);
        const subjectFilter: Document = {
            _id: { $in: chapters.map(chapter => chapter.subject_id) }
        };
        if (!includeInactiveSubjects) subjectFilter.status = "active";
        const [subjects, favorites, countRows] = await Promise.all([
            db.collection("pyq_subjects").find(subjectFilter).toArray(),
            db.collection("pyq_exam_favorites").find({
                chapter_id: { $in: chapterIds },
                status: "active"
            }).sort({ display_order: 1, _id: 1 }).toArray(),
            db.collection("pyq_questions").aggregate<{ _id: ObjectId; total: number }>([
                { $match: { chapter_id: { $in: chapterIds }, status: "active" } },
                { $group: { _id: "$chapter_id", total: { $sum: 1 } } }
            ]).toArray()
        ]);
        const subjectById = new Map(subjects.map(subject => [subject._id.toString(), subject]));
        const favoritesByChapter = new Map<string, string[]>();
        for (const favorite of favorites) {
            const key = favorite.chapter_id.toString();
            const topics = favoritesByChapter.get(key) ?? [];
            topics.push(favorite.topic);
            favoritesByChapter.set(key, topics);
        }
        const countByChapter = new Map(countRows.map(row => [row._id.toString(), row.total]));
        return chapters.flatMap(chapter => {
            const subject = subjectById.get(chapter.subject_id.toString());
            if (!subject) return [];
            return [{
                ...serialize(chapter),
                subject_id: chapter.subject_id.toString(),
                subject: { id: subject._id.toString(), name: subject.name, icon: subject.icon },
                total_questions: countByChapter.get(chapter._id.toString()) ?? 0,
                exam_favorites: favoritesByChapter.get(chapter._id.toString()) ?? []
            }];
        });
    },

    async withQuestionContext(questions: Document[]) {
        if (!questions.length) return [];
        const db = await connectToMongoDB();
        const [chapters, subjects] = await Promise.all([
            db.collection("pyq_chapters").find({
                _id: { $in: questions.map(question => question.chapter_id) },
                status: "active"
            }).toArray(),
            db.collection("pyq_subjects").find({
                _id: { $in: questions.map(question => question.subject_id) },
                status: "active"
            }).toArray()
        ]);
        const chapterById = new Map(chapters.map(chapter => [chapter._id.toString(), chapter]));
        const subjectById = new Map(subjects.map(subject => [subject._id.toString(), subject]));
        return questions.flatMap(question => {
            const chapter = chapterById.get(question.chapter_id.toString());
            const subject = subjectById.get(question.subject_id.toString());
            return chapter && subject && chapter.subject_id.equals(question.subject_id)
                ? [questionRecord(question, chapter, subject)]
                : [];
        });
    },

    pageSizeMax: PAGE_SIZE_MAX
};
