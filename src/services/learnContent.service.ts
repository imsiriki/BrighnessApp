import { ObjectId, Document } from "mongodb";
import { connectToMongoDB } from "../config/db";
import { LearnContentDefinition } from "../models/learnContent.model";

export interface LearnContentPage {
    data: Record<string, unknown>[];
    pagination: {
        page: number;
        page_size: number;
        total_items: number;
        total_pages: number;
    };
}

export function createLearnContentService(definition: LearnContentDefinition) {
    async function getCollection() {
        const database = await connectToMongoDB();
        return database.collection<Document>(definition.collectionName);
    }

    return {
        async list(
            page: number,
            pageSize: number,
            status?: string,
            search?: string,
            sort?: string
        ): Promise<LearnContentPage> {
            const collection = await getCollection();
            const filter: Record<string, unknown> = status ? { status } : {};
            if (search) {
                const searchableFields = Object.entries(definition.fields)
                    .filter(([, field]) => field.type === "string")
                    .map(([name]) => name);
                if (searchableFields.length > 0) {
                    const pattern = new RegExp(
                        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                        "i"
                    );
                    filter.$or = searchableFields.map(name => ({
                        [name]: pattern
                    }));
                }
            }

            const descending = sort?.startsWith("-");
            const sortField = sort?.replace(/^[-+]/, "") || "display_order";
            const allowedSortFields = new Set([
                "display_order",
                "created_at",
                "updated_at",
                ...Object.keys(definition.fields)
            ]);
            const effectiveSortField = allowedSortFields.has(sortField)
                ? sortField
                : "display_order";
            const sortDocument: Record<string, 1 | -1> = {
                [effectiveSortField]: descending ? -1 : 1
            };
            if (effectiveSortField !== "display_order") {
                sortDocument.display_order = 1;
            }
            sortDocument._id = 1;
            const skip = (page - 1) * pageSize;
            const [records, totalItems] = await Promise.all([
                collection
                    .find(filter)
                    .sort(sortDocument)
                    .skip(skip)
                    .limit(pageSize)
                    .toArray(),
                collection.countDocuments(filter)
            ]);

            return {
                data: records.map(({ _id, ...record }) => ({
                    id: _id.toString(),
                    ...record
                })),
                pagination: {
                    page,
                    page_size: pageSize,
                    total_items: totalItems,
                    total_pages: Math.ceil(totalItems / pageSize)
                }
            };
        },

        async create(payload: Record<string, string | number>) {
            const collection = await getCollection();
            const now = new Date();
            const record = {
                ...payload,
                created_at: now,
                updated_at: now
            };
            const result = await collection.insertOne(record);

            return { id: result.insertedId.toString(), ...record };
        },

        async update(
            id: string,
            payload: Record<string, string | number>
        ) {
            const collection = await getCollection();
            const objectId = new ObjectId(id);
            const result = await collection.updateOne(
                { _id: objectId },
                { $set: { ...payload, updated_at: new Date() } }
            );

            if (result.matchedCount === 0) {
                return null;
            }

            const record = await collection.findOne({ _id: objectId });
            if (!record) {
                return null;
            }

            const { _id, ...data } = record;
            return { id: _id.toString(), ...data };
        },

        async remove(id: string): Promise<boolean> {
            const collection = await getCollection();
            const result = await collection.deleteOne({ _id: new ObjectId(id) });
            return result.deletedCount > 0;
        }
    };
}
