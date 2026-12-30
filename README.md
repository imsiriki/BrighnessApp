# BrightnessAdmin API

Node.js and TypeScript API using the shared MongoDB connection configured by
`MONGODB_URI`. The Learn tab content is stored in five independent collections:

| Learn section | Collection | Mobile GET | Admin POST/PUT/DELETE |
| --- | --- | --- | --- |
| Trending in Nearby Schools | `trending_schools` | `/api/mobile/trending-schools` | `/api/admin/trending-schools` |
| Explore Subjects | `learn_subjects` | `/api/mobile/subjects` | `/api/admin/subjects` |
| Your Expert Teachers | `expert_teachers` | `/api/mobile/expert-teachers` | `/api/admin/expert-teachers` |
| Learn from Your Teachers | `teacher_lessons` | `/api/mobile/teacher-lessons` | `/api/admin/teacher-lessons` |
| More For You | `recommended_content` | `/api/mobile/recommended-content` | `/api/admin/recommended-content` |

Mobile paths support only `GET`; admin paths support `POST`, `PUT /:id`, and
`DELETE /:id`. MongoDB ObjectIds are returned as `id`. Records include
`display_order`, `status`, `created_at`, and `updated_at`. Status values are
`active` and `inactive`; newly created records default to active and display
order zero. Updates change `updated_at`.

## Listing and validation

List endpoints accept `page` (default 1), `page_size` (default 10, maximum 100),
optional `search`, `sort`, and `status=active|inactive`. `sort` accepts a field
name and prefixes with `-` for descending order, for example
`sort=-display_order`. Results include pagination metadata. Omitting `status`
returns both active and inactive records.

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
curl "http://localhost:3000/api/mobile/trending-schools?page=1&page_size=10&status=active"
curl "http://localhost:3000/api/mobile/subjects"
curl "http://localhost:3000/api/mobile/expert-teachers"
curl "http://localhost:3000/api/mobile/teacher-lessons"
curl "http://localhost:3000/api/mobile/recommended-content"

# Create examples (use the returned data.id for the update/delete examples)
curl -X POST http://localhost:3000/api/admin/trending-schools \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Arithmetic Progression","description":"Guided examples","subject":"Maths","thumbnail_image":"https://example.test/ap.jpg","total_learners":55986,"display_order":1,"status":"active"}'
curl -X POST http://localhost:3000/api/admin/subjects \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"subject_name":"Chemistry","description":"Explore Chemistry","subject_icon":"flask","subject_color":"#7C3AED","display_order":1,"status":"active"}'
curl -X POST http://localhost:3000/api/admin/expert-teachers \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"teacher_name":"Aman Mahajan","profile_image":"https://example.test/teacher.jpg","subject":"Physics","qualification":"M.Sc. Physics","experience":"8 years","description":"Physics educator","display_order":1,"status":"active"}'
curl -X POST http://localhost:3000/api/admin/teacher-lessons \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"teacher_id":"REPLACE_WITH_TEACHER_ID","teacher_name":"Aman Mahajan","subject":"Physics","lesson_title":"Introduction to Motion","lesson_description":"Motion fundamentals","thumbnail_image":"https://example.test/motion.jpg","display_order":1,"status":"active"}'
curl -X POST http://localhost:3000/api/admin/recommended-content \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content_title":"Triangles","subject":"Maths","description":"Triangle concepts","thumbnail_image":"https://example.test/triangles.jpg","teacher_id":"REPLACE_WITH_TEACHER_ID","display_order":1,"status":"active"}'

# Update and delete a record in any one section
curl -X PUT http://localhost:3000/api/admin/subjects/REPLACE_WITH_ID \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"inactive","display_order":2}'
curl -X DELETE http://localhost:3000/api/admin/subjects/REPLACE_WITH_ID \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN"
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
