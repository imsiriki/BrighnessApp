import "dotenv/config";
import { Db, Document, ObjectId } from "mongodb";
import { connectToMongoDB, disconnectFromMongoDB } from "../config/db";

async function seedIfEmpty(
    database: Db,
    collectionName: string,
    records: Record<string, unknown>[]
): Promise<Document[]> {
    const collection = database.collection<Document>(collectionName);
    if (await collection.countDocuments({}) === 0) {
        const now = new Date();
        await collection.insertMany(
            records.map(record => ({
                ...record,
                created_at: now,
                updated_at: now
            }))
        );
        console.log(`Seeded ${records.length} ${collectionName} record(s).`);
    }

    return collection.find({}).sort({ _id: 1 }).limit(1).toArray();
}

async function seedLearnContent(): Promise<void> {
    const database = await connectToMongoDB();

    try {
        await seedIfEmpty(database, "learn_subjects", [
            { subject_name: "Chemistry", subject_icon: "flask", subject_color: "#7C3AED", display_order: 1, status: "active" },
            { subject_name: "Maths", subject_icon: "sigma", subject_color: "#0D9488", display_order: 2, status: "active" },
            { subject_name: "Physics", subject_icon: "bolt", subject_color: "#2563EB", display_order: 3, status: "active" },
            { subject_name: "Biology", subject_icon: "dna", subject_color: "#16A34A", display_order: 4, status: "active" }
        ]);

        await seedIfEmpty(database, "trending_schools", [
            {
                title: "Arithmetic Progression",
                description: "Explore arithmetic progressions with guided examples.",
                subject: "Maths",
                thumbnail_image: "",
                total_learners: 55986,
                display_order: 1,
                status: "active"
            }
        ]);

        const teachers = await seedIfEmpty(database, "expert_teachers", [
            {
                teacher_name: "Aman Mahajan",
                profile_image: "",
                subject: "Physics",
                qualification: "M.Sc. Physics",
                experience: "8 years",
                description: "Experienced physics educator.",
                display_order: 1,
                status: "active"
            }
        ]);
        const teacherId = teachers[0]?._id;

        if (teacherId instanceof ObjectId) {
            await seedIfEmpty(database, "teacher_lessons", [
                {
                    teacher_id: teacherId.toString(),
                    teacher_name: "Aman Mahajan",
                    subject: "Physics",
                    lesson_title: "Introduction to Motion",
                    lesson_description: "Build a foundation in motion and measurement.",
                    thumbnail_image: "",
                    display_order: 1,
                    status: "active"
                }
            ]);

            await seedIfEmpty(database, "recommended_content", [
                {
                    content_title: "Triangles",
                    subject: "Maths",
                    description: "Review key triangle concepts and practice questions.",
                    thumbnail_image: "",
                    teacher_id: teacherId.toString(),
                    display_order: 1,
                    status: "active"
                },
                {
                    content_title: "Coordinates",
                    subject: "Maths",
                    description: "Learn the basics of coordinate geometry.",
                    thumbnail_image: "",
                    teacher_id: teacherId.toString(),
                    display_order: 2,
                    status: "active"
                }
            ]);
        }
    } finally {
        await disconnectFromMongoDB();
    }
}

seedLearnContent().catch(error => {
    console.error("Learn content seeding failed:", error);
    process.exitCode = 1;
});
