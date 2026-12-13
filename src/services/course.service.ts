
// import { connectToMongoDB } from "../config/db";

// const DATABASE_NAME = "BrightnessAdminDataBase";
// const COLLECTION_NAME = "courses";

// export async function getAllCourses(
//     page: number = 1,
//     pageSize: number = 10
// ) {
//     const client = await connectToMongoDB();

//     const db = client.db(DATABASE_NAME);

//     const collection = db.collection(COLLECTION_NAME);

//     const skip = (page - 1) * pageSize;

//     const [courses, totalItems] = await Promise.all([
//         collection
//             .find({})
//             .sort({ _id: -1 })
//             .skip(skip)
//             .limit(pageSize)
//             .toArray(),

//         collection.countDocuments({})
//     ]);

//     const data = courses.map(({ _id, ...course }) => ({
//         id: _id.toString(),
//         ...course
//     }));

//     return {
//         data,
//         pagination: {
//             page,
//             page_size: pageSize,
//             total_items: totalItems,
//             total_pages: Math.ceil(totalItems / pageSize)
//         }
//     };
// }




import { ObjectId } from "mongodb";
import { connectToMongoDB } from "../config/db";

const DATABASE_NAME = "BrightnessAdminDataBase";
const COLLECTION_NAME = "courses";

export interface CourseInput {
    title: string;
    course_slug?: string;
    academic_session?: string;
    course_type?: string;
    target_year?: number;
    discount_percent?: number;
    schedule?: {
        days: string;
        time: string;
        session_duration: string;
    };
    tests?: {
        type: string;
        frequency: string;
    };
    price?: number;
    enrollment_status?: string;
    category?: string;
    class?: number;
    duration?: string;
    subjects?: string[];
    languages?: string[];
    mrp?: number;
    video_lectures_available?: string;
    course_offerings?: string[];
}

async function getCourseCollection() {
    const client = await connectToMongoDB();
    const db = client.db(DATABASE_NAME);

    return db.collection(COLLECTION_NAME);
}

// GET - All courses
export async function getAllCourses(
    page = 1,
    pageSize = 10
) {
    const collection = await getCourseCollection();

    const skip = (page - 1) * pageSize;

    const [courses, totalItems] = await Promise.all([
        collection
            .find({})
            .sort({ _id: -1 })
            .skip(skip)
            .limit(pageSize)
            .toArray(),

        collection.countDocuments({})
    ]);

    return {
        data: courses.map(({ _id, ...course }) => ({
            id: _id.toString(),
            ...course
        })),
        pagination: {
            page,
            page_size: pageSize,
            total_items: totalItems,
            total_pages: Math.ceil(totalItems / pageSize)
        }
    };
}

// POST - Create course
export async function createCourse(payload: CourseInput) {
    const collection = await getCourseCollection();

    const course = {
        ...payload,
        created_at: new Date(),
        updated_at: new Date()
    };

    const result = await collection.insertOne(course);

    return {
        id: result.insertedId.toString(),
        ...course
    };
}

// PUT - Update course
export async function updateCourse(
    id: string,
    payload: Partial<CourseInput>
) {
    const collection = await getCourseCollection();

    const result = await collection.updateOne(
        { _id: new ObjectId(id) },
        {
            $set: {
                ...payload,
                updated_at: new Date()
            }
        }
    );

    if (result.matchedCount === 0) {
        return null;
    }

    const updatedCourse = await collection.findOne({
        _id: new ObjectId(id)
    });

    if (!updatedCourse) {
        return null;
    }

    const { _id, ...course } = updatedCourse;

    return {
        id: _id.toString(),
        ...course
    };
}

// DELETE - Delete course
export async function deleteCourse(id: string) {
    const collection = await getCourseCollection();

    const result = await collection.deleteOne({
        _id: new ObjectId(id)
    });

    return result.deletedCount > 0;
}
