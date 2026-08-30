# AI Assessment Extraction & Answer Mapping

A web app that automatically extracts questions from an exam paper, locates and highlights student answers on the answer sheet, and grades each response using Google Gemini.

Built as a hiring assignment for VedaAI.

Live Demo: https://mapper-vedaai-git-main-smarth-maliks-projects.vercel.app/

## What it does

1. **Upload** a question paper (PDF or image) and an answer sheet (PDF or image)
2. **Extract** — Gemini reads the question paper and returns every question with marks
3. **Map** — Gemini locates each answer on the answer sheet and returns bounding box coordinates
4. **Grade** — Gemini scores each answer and gives concise feedback
5. **View** — Results page shows the graded question list alongside the answer sheet with green highlights for each selected answer

## Tech stack

- **Next.js 14** (App Router, TypeScript)
- **Google Gemini** (`gemini-3.6-flash`) — vision + text model for all three AI steps
- **pdfjs-dist v4** — client-side PDF rendering with overlay highlights
- **Tailwind CSS** — UI styling

## Setup

```bash
npm install
```

Create a `.env.local` file:

```
GEMINI_API_KEY=your_key_here
```

Run locally:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How it works

Three sequential API routes handle the processing pipeline:

| Route | Input | Output |
|---|---|---|
| `POST /api/extract-questions` | Question paper file | `Question[]` with id, number, text, maxMarks |
| `POST /api/extract-answers` | Answer sheet + questions | `MappedAnswer[]` with bounding boxes per page |
| `POST /api/grade` | Questions + mapped answers | Graded answers with score and feedback |

Results are stored in a module-level in-memory Map (keyed by UUID) to bypass browser storage limits, then passed to the results page via URL id.

## Edge cases handled

- Sub-questions (`11(a)`, `11(b)`) extracted as separate entries
- Answers written out of order — matched by question number, not position
- Multi-page answers — one bounding box region per page
- Unanswered questions — explicitly marked, scored 0
- Unmatched answers (can't be linked to a question) — shown separately
- Image and PDF answer sheets both supported

## Assumptions & Limitations

- **Handwriting quality** — bounding box accuracy depends on how legibly the student writes; very messy handwriting may produce loose or slightly misaligned highlights
- **Question numbering** — assumes students write the question number before their answer; unnumbered answers are flagged as unmatched
- **File size** — max 10 MB per file; very large scanned PDFs should be compressed before uploading
- **In-memory storage** — results are held in server memory for the session; restarting the server clears them (sufficient for demo, not production)
- **Single student** — designed for one answer sheet at a time; batch processing is not supported
- **Language** — optimised for English; other languages may work but are untested
