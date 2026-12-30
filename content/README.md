# FutKit Content Folder

Put FUTMINNA study materials here. This folder will be used for bulk import into Supabase Storage/database.

## Recommended structure

```text
content/
  materials/                  # lecture notes / handouts / revision PDFs
    SICT/
      Computer-Science/
        100L/
          1st-semester/
            COS101/
              COS101-introduction-to-computing-notes.pdf
  past-questions/             # past questions (PDF/images/docs as provided)
    SICT/
      Computer-Science/
        100L/
          1st-semester/
            COS101/
              COS101-2022-2023-past-question.pdf
              COS101-2023-2024-past-question.pdf
  cbt-drafts/                 # source-cited JSON drafts; admin preview/publish only
```

## Naming convention (important)
Use clear names so bulk import can detect metadata:

`COURSECODE-SESSION-type.ext`

Examples:
- `MTH101-2023-2024-past-question.pdf`
- `MTH101-2022-2023-solved-past-question.pdf`
- `CSC201-week-1-lecture-note.pdf`

CBT JSON drafts in `content/cbt-drafts/` are not student-visible. Import them from the administrator console, confirm the verified source and answer key, and explicitly publish each reviewed question.

## Metadata to include (CSV optional but helpful)
If possible, add a `content/index.csv` with columns:

`school,department,level,semester,course_code,course_title,type,session,title,file_path,verified`

`type` values: `note`, `past_question`, `revision`

## Workflow
- Developer bulk-imports existing files first.
- After launch, Course Reps/Admins upload new files through the Admin Portal.
- Only verified materials should be published to students.
