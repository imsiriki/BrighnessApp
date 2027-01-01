import { Document, ObjectId } from "mongodb";
import { connectToMongoDB } from "../config/db";
import {
    RapidRevisionFeaturedInput,
    RapidRevisionSubjectInput,
    RapidRevisionVideoInput
} from "../models/rapidRevision.model";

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

export const rapidRevisionService = {
    async listSubjects() {
        const db = await connectToMongoDB();
        const records = await db.collection("rapid_revision_subjects")
            .find({ status: "active" })
            .sort({ display_order: 1, _id: 1 })
            .toArray();
        return records.map(serialize);
    },

    async listVideos(options: {
        page: number;
        pageSize: number;
        subjectId?: string;
        keyword?: string;
    }) {
        const db = await connectToMongoDB();
        const subjects = await db.collection("rapid_revision_subjects")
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
            filter.$or = [
                { chapter_title: keyword },
                { description: keyword },
                { keywords: keyword },
                { subject_id: { $in: matchingSubjectIds } }
            ];
        }

        const skip = (options.page - 1) * options.pageSize;
        const [videos, total] = await Promise.all([
            db.collection("rapid_revision_videos").find(filter)
                .sort({ display_order: 1, _id: 1 })
                .skip(skip)
                .limit(options.pageSize)
                .toArray(),
            db.collection("rapid_revision_videos").countDocuments(filter)
        ]);
        return pageResult(await this.withSubjects(videos), options.page, options.pageSize, total);
    },

    async getVideo(id: string) {
        const db = await connectToMongoDB();
        const video = await db.collection("rapid_revision_videos").findOne({
            _id: new ObjectId(id),
            status: "active"
        });
        if (!video) return null;
        const subject = await db.collection("rapid_revision_subjects").findOne({
            _id: video.subject_id,
            status: "active"
        });
        return subject ? this.formatVideo(video, subject) : null;
    },

    async listFeatured(page: number, pageSize: number) {
        const db = await connectToMongoDB();
        const subjects = await db.collection("rapid_revision_subjects")
            .find({ status: "active" }, { projection: { _id: 1 } })
            .toArray();
        const activeSubjectIds = subjects.map(subject => subject._id);
        const videos = await db.collection("rapid_revision_videos")
            .find({ status: "active", subject_id: { $in: activeSubjectIds } }, { projection: { _id: 1 } })
            .toArray();
        const activeVideoIds = videos.map(video => video._id);
        const filter = { status: "active", video_id: { $in: activeVideoIds } };
        const skip = (page - 1) * pageSize;
        const [featured, total] = await Promise.all([
            db.collection("rapid_revision_featured").find(filter)
                .sort({ display_order: 1, _id: 1 })
                .skip(skip)
                .limit(pageSize)
                .toArray(),
            db.collection("rapid_revision_featured").countDocuments(filter)
        ]);
        const videoIds = featured.map(item => item.video_id);
        const records = await db.collection("rapid_revision_videos")
            .find({ _id: { $in: videoIds }, status: "active" })
            .toArray();
        const byId = new Map(records.map(video => [video._id.toString(), video]));
        const result = await this.withSubjects(records);
        const formattedById = new Map(result.map(video => [video.id, video]));
        const data = featured.flatMap(item => {
            const video = byId.get(item.video_id.toString());
            const formatted = video && formattedById.get(video._id.toString());
            return formatted ? [{ ...formatted, featured_id: item._id.toString() }] : [];
        });
        return pageResult(data, page, pageSize, total);
    },

    async listSubjectVideos(id: string, page: number, pageSize: number) {
        const db = await connectToMongoDB();
        const subject = await db.collection("rapid_revision_subjects").findOne({
            _id: new ObjectId(id),
            status: "active"
        });
        if (!subject) return null;
        return this.listVideos({ page, pageSize, subjectId: id });
    },

    async createSubject(input: RapidRevisionSubjectInput) {
        const db = await connectToMongoDB();
        const now = new Date();
        const record = { ...input, created_at: now, updated_at: now };
        const result = await db.collection("rapid_revision_subjects").insertOne(record);
        return { id: result.insertedId.toString(), ...record };
    },

    async updateSubject(id: string, input: Partial<RapidRevisionSubjectInput>) {
        const db = await connectToMongoDB();
        const result = await db.collection("rapid_revision_subjects").updateOne(
            { _id: new ObjectId(id) },
            { $set: { ...input, updated_at: new Date() } }
        );
        if (!result.matchedCount) return null;
        const record = await db.collection("rapid_revision_subjects").findOne({ _id: new ObjectId(id) });
        return record ? serialize(record) : null;
    },

    async deactivateSubject(id: string) {
        return this.updateSubject(id, { status: "inactive" });
    },

    async createVideo(input: RapidRevisionVideoInput) {
        const db = await connectToMongoDB();
        const subject = await db.collection("rapid_revision_subjects").findOne({
            _id: new ObjectId(input.subject_id),
            status: "active"
        });
        if (!subject) return { error: "subject_not_found" as const };
        const { subject_id, ...fields } = input;
        const now = new Date();
        const record = {
            ...fields,
            is_featured: fields.is_featured === true && fields.status !== "inactive",
            subject_id: new ObjectId(subject_id),
            created_at: now,
            updated_at: now
        };
        const result = await db.collection("rapid_revision_videos").insertOne(record);
        if (record.is_featured) {
            await this.syncFeaturedRecord(result.insertedId, true, record.display_order ?? 0);
        }
        return { data: { id: result.insertedId.toString(), ...record, subject_id } };
    },

    async updateVideo(id: string, input: Partial<RapidRevisionVideoInput>) {
        const db = await connectToMongoDB();
        if (input.subject_id) {
            const subject = await db.collection("rapid_revision_subjects").findOne({
                _id: new ObjectId(input.subject_id),
                status: "active"
            });
            if (!subject) return { error: "subject_not_found" as const };
        }
        const { subject_id, ...fields } = input;
        const updates: Document = { ...fields, updated_at: new Date() };
        if (subject_id) updates.subject_id = new ObjectId(subject_id);
        if (input.status === "inactive") updates.is_featured = false;
        const result = await db.collection("rapid_revision_videos").updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );
        if (!result.matchedCount) return { data: null };
        const record = await db.collection("rapid_revision_videos").findOne({ _id: new ObjectId(id) });
        if (!record) return { data: null };
        const active = record.status === "active" && record.is_featured === true;
        if (!active && record.is_featured === true) {
            record.is_featured = false;
            await db.collection("rapid_revision_videos").updateOne(
                { _id: record._id },
                { $set: { is_featured: false, updated_at: new Date() } }
            );
        }
        await this.syncFeaturedRecord(record._id, active, record.display_order);
        const subject = await db.collection("rapid_revision_subjects").findOne({ _id: record.subject_id });
        return { data: subject ? this.formatVideo(record, subject) : serialize(record) };
    },

    async deactivateVideo(id: string) {
        const db = await connectToMongoDB();
        const now = new Date();
        const result = await db.collection("rapid_revision_videos").updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: "inactive", is_featured: false, updated_at: now } }
        );
        if (!result.matchedCount) return false;
        await db.collection("rapid_revision_featured").updateMany(
            { video_id: new ObjectId(id), status: "active" },
            { $set: { status: "inactive", updated_at: now } }
        );
        return true;
    },

    async createFeatured(input: RapidRevisionFeaturedInput) {
        const db = await connectToMongoDB();
        const video = await db.collection("rapid_revision_videos").findOne({
            _id: new ObjectId(input.video_id),
            status: "active"
        });
        if (!video || !await db.collection("rapid_revision_subjects").findOne({
            _id: video.subject_id,
            status: "active"
        })) return { error: "video_not_found" as const };
        const { video_id, ...fields } = input;
        const now = new Date();
        const record = {
            ...fields,
            video_id: new ObjectId(video_id),
            created_at: now,
            updated_at: now
        };
        const result = await db.collection("rapid_revision_featured").insertOne(record);
        await db.collection("rapid_revision_videos").updateOne(
            { _id: video._id },
            { $set: { is_featured: input.status === "active", updated_at: now } }
        );
        return { data: { id: result.insertedId.toString(), ...record, video_id } };
    },

    async updateFeatured(id: string, input: Partial<RapidRevisionFeaturedInput>) {
        const db = await connectToMongoDB();
        const collection = db.collection("rapid_revision_featured");
        const previous = await collection.findOne({ _id: new ObjectId(id) });
        if (!previous) return { data: null };
        const targetId = input.video_id ? new ObjectId(input.video_id) : previous.video_id;
        if (input.video_id || input.status === "active") {
            const video = await db.collection("rapid_revision_videos").findOne({
                _id: targetId,
                status: "active"
            });
            if (!video || !await db.collection("rapid_revision_subjects").findOne({
                _id: video.subject_id,
                status: "active"
            })) return { error: "video_not_found" as const };
        }
        const { video_id, ...fields } = input;
        const updates: Document = { ...fields, updated_at: new Date() };
        if (video_id) updates.video_id = targetId;
        await collection.updateOne({ _id: new ObjectId(id) }, { $set: updates });
        const updated = await collection.findOne({ _id: new ObjectId(id) });
        const now = new Date();
        const active = updated?.status === "active";
        if (!previous.video_id.equals(targetId)) {
            await db.collection("rapid_revision_videos").updateOne(
                { _id: previous.video_id },
                { $set: { is_featured: false, updated_at: now } }
            );
        }
        await db.collection("rapid_revision_videos").updateOne(
            { _id: targetId },
            { $set: { is_featured: active, updated_at: now } }
        );
        return {
            data: updated
                ? { ...serialize(updated), video_id: updated.video_id.toString() }
                : null
        };
    },

    async deactivateFeatured(id: string) {
        const db = await connectToMongoDB();
        const result = await db.collection("rapid_revision_featured").updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: "inactive", updated_at: new Date() } }
        );
        if (!result.matchedCount) return false;
        const featured = await db.collection("rapid_revision_featured").findOne({ _id: new ObjectId(id) });
        if (featured) {
            const remaining = await db.collection("rapid_revision_featured").countDocuments({
                video_id: featured.video_id,
                status: "active"
            });
            if (!remaining) {
                await db.collection("rapid_revision_videos").updateOne(
                    { _id: featured.video_id },
                    { $set: { is_featured: false, updated_at: new Date() } }
                );
            }
        }
        return true;
    },

    async syncFeaturedRecord(videoId: ObjectId, active: boolean, displayOrder: number) {
        const db = await connectToMongoDB();
        const collection = db.collection("rapid_revision_featured");
        const existing = await collection.findOne({ video_id: videoId, status: "active" });
        const now = new Date();
        if (!active) {
            await collection.updateMany(
                { video_id: videoId, status: "active" },
                { $set: { status: "inactive", updated_at: now } }
            );
            return;
        }
        if (existing) {
            await collection.updateOne(
                { _id: existing._id },
                { $set: { display_order: displayOrder, updated_at: now } }
            );
            return;
        }
        await collection.insertOne({
            video_id: videoId,
            display_order: displayOrder,
            status: "active",
            created_at: now,
            updated_at: now
        });
    },

    async withSubjects(videos: Document[]) {
        const db = await connectToMongoDB();
        const subjects = await db.collection("rapid_revision_subjects").find({
            _id: { $in: videos.map(video => video.subject_id) },
            status: "active"
        }).toArray();
        const byId = new Map(subjects.map(subject => [subject._id.toString(), subject]));
        return videos.flatMap(video => {
            const subject = byId.get(video.subject_id.toString());
            return subject ? [this.formatVideo(video, subject)] : [];
        });
    },

    formatVideo(video: Document, subject: Document) {
        return {
            ...serialize(video),
            subject_id: video.subject_id.toString(),
            subject: {
                id: subject._id.toString(),
                name: subject.name,
                icon: subject.icon
            }
        };
    },

    pageSizeMax: PAGE_SIZE_MAX
};
