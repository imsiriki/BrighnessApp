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

## Notes tab APIs

Notes content is stored separately from Learn in the `note_subjects`,
`note_chapters`, and `featured_notes` MongoDB collections. Startup creates
indexes for ordered subject/chapter listings, chapter-to-subject lookup, and
one active featured placement per chapter. Mobile APIs return active records
whose subject is active; chapter note content is included on the individual
chapter detail endpoint.

| Mobile endpoint | Purpose |
| --- | --- |
| `GET /api/mobile/notes/subjects` | List subject filters |
| `GET /api/mobile/notes/chapters?subject_id=<id>&page=1&page_size=10` | List notes with optional subject, search, and pagination |
| `GET /api/mobile/notes/chapters/<id>` | Fetch complete chapter notes |
| `GET /api/mobile/notes/featured` | List featured notes |
| `GET /api/mobile/notes/search?q=reflection` | Search chapter titles |
| `GET /api/mobile/notes/chapters/<id>/related` | List notes from the same subject |

All Notes admin mutations use the existing admin bearer-token authentication:

| Admin endpoint | Purpose |
| --- | --- |
| `POST /api/admin/notes/subjects`, `PUT`/`DELETE /api/admin/notes/subjects/<id>` | Manage subject filters |
| `POST /api/admin/notes/chapters`, `PUT`/`DELETE /api/admin/notes/chapters/<id>` | Manage chapter notes |
| `POST /api/admin/notes/featured`, `PUT`/`DELETE /api/admin/notes/featured/<id>` | Manage featured placements |

Subject and chapter IDs in mutation requests must be MongoDB ObjectIds.
Chapter creation requires `subject_id`, `chapter_title`, `reading_time` (in
minutes), and `content`; `marks`, `description`, `thumbnail`, `display_order`,
and `status` are optional. Subject creation requires `name`; subject `icon`
is optional. Featured-note creation requires `chapter_id`. Status is
`active` or `inactive`; delete operations deactivate records instead of
physically removing them. The Notes responses use `success`, `message`, and
`data`, with paginated endpoints also returning `pagination`.

For example, after creating a subject, create a chapter and feature it using
the returned IDs:

```sh
curl -X POST http://localhost:3000/api/admin/notes/subjects \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Physics","icon":"physics.svg","display_order":1}'
curl -X POST http://localhost:3000/api/admin/notes/chapters \
  -H "Authorization: Bearer REPLACE_WITH_ADMIN_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"subject_id":"REPLACE_WITH_SUBJECT_ID","chapter_title":"Light: Reflection","marks":3,"reading_time":8,"content":"Revision notes","display_order":1}'
curl "http://localhost:3000/api/mobile/notes/chapters?subject_id=REPLACE_WITH_SUBJECT_ID&page=1&page_size=10"
```

Full request and response examples for every Notes API are in Swagger at
`/api/docs`.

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
