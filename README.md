# BrightnessAdmin API

Node.js and TypeScript API using the shared MongoDB connection configured by
`MONGODB_URI`. The Learn tab content is stored in five independent collections:

| Learn section | Collection | API base |
| --- | --- | --- |
| Trending in Nearby Schools | `trending_schools` | `/api/trending-schools` |
| Explore Subjects | `learn_subjects` | `/api/subjects` |
| Your Expert Teachers | `expert_teachers` | `/api/expert-teachers` |
| Learn from Your Teachers | `teacher_lessons` | `/api/teacher-lessons` |
| More For You | `recommended_content` | `/api/recommended-content` |

Each base path supports `GET` and `POST`; `PUT /:id` and `DELETE /:id` manage a
single record. MongoDB ObjectIds are returned as `id`. Records include
`display_order`, `status`, `created_at`, and `updated_at`. Status values are
`active` and `inactive`; newly created records default to active and display
order zero. Updates change `updated_at`.

## Listing and validation

List endpoints accept `page` (default 1), `page_size` (default 10, maximum 100),
and optional `status=active|inactive`. Results are sorted by display order,
then creation ID, and include pagination metadata. Omitting `status` returns
both active and inactive records.

Create and update requests accept only the fields belonging to that section.
Create requires `title` for trending content, `subject_name` for subjects,
`teacher_name` for teachers, `teacher_id` and `lesson_title` for lessons, and
`content_title` for recommendations. Update requires at least one valid field.
Invalid fields and values return HTTP 400; missing records return HTTP 404.

Swagger UI is available at `/api/docs` (the legacy `/api-swager` path remains
available).

## API examples

Start the API with `npm run dev`. These requests use the local server:

```sh
# List one page, or filter by active state
curl "http://localhost:3000/api/trending-schools?page=1&page_size=10&status=active"
curl "http://localhost:3000/api/subjects"
curl "http://localhost:3000/api/expert-teachers"
curl "http://localhost:3000/api/teacher-lessons"
curl "http://localhost:3000/api/recommended-content"

# Create examples (use the returned data.id for the update/delete examples)
curl -X POST http://localhost:3000/api/trending-schools \
  -H "Content-Type: application/json" \
  -d '{"title":"Arithmetic Progression","description":"Guided examples","subject":"Maths","thumbnail_image":"https://example.test/ap.jpg","total_learners":55986,"display_order":1,"status":"active"}'
curl -X POST http://localhost:3000/api/subjects \
  -H "Content-Type: application/json" \
  -d '{"subject_name":"Chemistry","description":"Explore Chemistry","subject_icon":"flask","subject_color":"#7C3AED","display_order":1,"status":"active"}'
curl -X POST http://localhost:3000/api/expert-teachers \
  -H "Content-Type: application/json" \
  -d '{"teacher_name":"Aman Mahajan","profile_image":"https://example.test/teacher.jpg","subject":"Physics","qualification":"M.Sc. Physics","experience":"8 years","description":"Physics educator","display_order":1,"status":"active"}'
curl -X POST http://localhost:3000/api/teacher-lessons \
  -H "Content-Type: application/json" \
  -d '{"teacher_id":"REPLACE_WITH_TEACHER_ID","teacher_name":"Aman Mahajan","subject":"Physics","lesson_title":"Introduction to Motion","lesson_description":"Motion fundamentals","thumbnail_image":"https://example.test/motion.jpg","display_order":1,"status":"active"}'
curl -X POST http://localhost:3000/api/recommended-content \
  -H "Content-Type: application/json" \
  -d '{"content_title":"Triangles","subject":"Maths","description":"Triangle concepts","thumbnail_image":"https://example.test/triangles.jpg","teacher_id":"REPLACE_WITH_TEACHER_ID","display_order":1,"status":"active"}'

# Update and delete a record in any one section
curl -X PUT http://localhost:3000/api/subjects/REPLACE_WITH_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"inactive","display_order":2}'
curl -X DELETE http://localhost:3000/api/subjects/REPLACE_WITH_ID
```

## Sample database content

Set `MONGODB_URI`, then run `npm run seed:learn` to insert sample records for
all five sections. The command only seeds a collection when it is empty, so
existing Learn data is not overwritten. To clear a sample collection, manage it
directly in MongoDB before re-running the seed command.

## Checks

```sh
npm run type-check
npm test
```
