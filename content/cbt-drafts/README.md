# 100L CBT draft banks

These are original, source-cited question drafts for admin review. They are not verified or published banks. Do not publish an item until an admin has checked its source location, course fit, keyed answer, and explanation.

| Draft | Supabase source | Location reference |
| --- | --- | --- |
| `COS101.draft.json` | `COS 101 Possible Exam Questions.pdf` (`29640309-71dc-46fa-9ec9-9b1236becb91`) | PDF page in `sourcePage` |
| `GST111.draft.json` | `GST 111 2024.pptx` (`34cd1f79-3996-4b87-a4cb-20790f61715a`) | Slide number in `sourcePage` |

The GST compiled-question PDF (`37941a71-2ee4-484a-8f3f-b3d4c75096e6`) has only a minimal text layer; it was not used as a question source. The GST drafts instead cite the readable course presentation. The question wording and scenarios in these files are newly authored and are not copied from the question paper.

## Import and review

1. Apply `supabase/migrations/20261230_cbt_question_pipeline.sql`.
2. Sign in as an administrator and open **Admin console → CBT question bank**.
3. Select the matching course and verified source material. Open the source in a second tab and check the cited page or slide.
4. Paste the matching JSON array into **Question JSON**, preview it, then save it as drafts.
5. Expand each draft in the review queue, inspect the source and answer key, and choose **Verify & publish** only after review.

The JSON `answer` is zero-based (`0` means option A). `sourcePage` is a PDF page or presentation slide number.

## Source mapping hold

`MTH101` is deliberately not included yet. The file mapped in `content/import-report.json` as `MAT 101 ALGEBRAL AND NUMBER THEORY.pdf` identifies its course code as `MAT111` in its guide text. That course mismatch must be resolved before using it as MTH101 evidence. No official FUTMINNA handbook was present in the local source set, so these two banks are course-material-aligned drafts, not handbook-certified content.
