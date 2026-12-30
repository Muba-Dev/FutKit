# 100L CBT draft banks

These are unpublished question drafts for admin review. They are not verified banks. Do not publish an item until an admin has checked its source, course fit, keyed answer, and explanation.

| Draft | Supabase source | Location reference |
| --- | --- | --- |
| `COS101.draft.json` | `COS 101 Possible Exam Questions.pdf` (`29640309-71dc-46fa-9ec9-9b1236becb91`) | PDF page in `sourcePage` |
| `GST111.draft.json` | `BSG GST111 COMPILED QUESTIONS.pdf` (`37941a71-2ee4-484a-8f3f-b3d4c75096e6`) | No per-question page references; the PDF is scanned/image-only and requires manual verification |

The readable `GST 111 2024.pptx` (`34cd1f79-3996-4b87-a4cb-20790f61715a`) is available as a reference, but it is not the cited source for the current GST111 draft. The COS101 draft questions are newly authored from the identified course material; the GST111 bank is explicitly a draft and must be checked against a readable official source and answer key.

## Import and review

1. Apply `supabase/migrations/20261230_cbt_question_pipeline.sql`.
2. Sign in as an administrator and open **Admin console → CBT question bank**.
3. Select the matching course and verified source material. Open the source in a second tab and check the cited page or slide.
4. Paste the matching JSON array or a course-bank object with a `course`/`courseCode` and `questions` array into **Question JSON**. The importer also accepts `explain` as an alias for `explanation`. Preview the matching course, then save it as drafts.
5. Expand each draft in the review queue, inspect the source and answer key, and choose **Verify & publish** only after review.

The JSON `answer` is zero-based (`0` means option A). `sourcePage` is a PDF page or presentation slide number; without one, the admin review link opens the selected source at its beginning. Alternate COS101/MTH101 course-bank envelopes in this folder are draft-only and must be source-checked before importing.

Without a saved course blueprint, exam mode selects up to 40 verified questions and allows one minute per selected question. Admin-configured blueprints override those defaults.

## Source mapping hold

`MTH101` is held from the source-verified banks. The file mapped in `content/import-report.json` as `MAT 101 ALGEBRAL AND NUMBER THEORY.pdf` identifies its course code as `MAT111` in its guide text. The admin importer blocks this known source from MTH101 drafts until its course mapping is corrected; any MTH101-labeled draft based on it remains unverified and must not be imported or published. No official FUTMINNA handbook was present in the local source set, so the COS101 and GST111 banks are course-material-aligned drafts, not handbook-certified content.
