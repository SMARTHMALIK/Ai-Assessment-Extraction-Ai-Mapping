import { GoogleGenerativeAI } from '@google/generative-ai'
import { Question, MappedAnswer } from '@/types'

function getClient() {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error('GEMINI_API_KEY is not set')
  return new GoogleGenerativeAI(key)
}

function parseJSON<T>(text: string, fallback: T): T {
  const clean = text.replace(/```(?:json)?\s*/g, '').replace(/```\s*/g, '').trim()
  const match = clean.match(/\[[\s\S]*\]/)
  if (!match) return fallback
  try {
    return JSON.parse(match[0]) as T
  } catch {
    return fallback
  }
}

export async function extractQuestions(
  fileBase64: string,
  mimeType: string
): Promise<Question[]> {
  const model = getClient().getGenerativeModel({
    model: 'gemini-3.6-flash',
    generationConfig: { temperature: 0 },
  })

  const prompt = `You are an expert at reading exam question papers. Extract every single question from this document.

Rules:
- Return questions in the EXACT order they appear on the paper (top to bottom, left to right)
- Sub-parts MUST be separate entries. Examples:
    "11(a)" and "11(b)" → two separate entries with numbers "11(a)" and "11(b)"
    "Q3(i)" and "Q3(ii)" → two separate entries
- Preserve the original question number EXACTLY as printed (e.g. "11(a)" not "11a")
- Include the complete, full question text — do not truncate
- If marks are shown (e.g. "[5 marks]", "(5)", "5 Marks"), set maxMarks to that integer
- If no marks shown, omit maxMarks entirely
- Do NOT skip any question or sub-part, even if it looks like a continuation
- Assign sequential ids: q1, q2, q3 ...

Return ONLY a valid JSON array with no markdown fences, no explanation:
[
  {"id": "q1", "number": "1", "text": "Complete question text here", "maxMarks": 5},
  {"id": "q2", "number": "2(a)", "text": "Complete sub-part text", "maxMarks": 3},
  {"id": "q3", "number": "2(b)", "text": "Next sub-part text", "maxMarks": 2}
]`

  const result = await model.generateContent([
    { inlineData: { mimeType, data: fileBase64 } },
    prompt,
  ])

  const questions = parseJSON<Question[]>(result.response.text(), [])
  return questions.map((q, i) => ({ ...q, id: q.id || `q${i + 1}` }))
}

export async function extractAndMapAnswers(
  answerSheetBase64: string,
  answerSheetMimeType: string,
  questions: Question[]
): Promise<MappedAnswer[]> {
  const model = getClient().getGenerativeModel({
    model: 'gemini-3.6-flash',
    generationConfig: { temperature: 0 },
  })

  const questionList = questions
    .map(q => `${q.id}: Q${q.number} — ${q.text.slice(0, 250)}`)
    .join('\n')

  const prompt = `You are an expert at reading handwritten student answer sheets. Analyze this answer sheet carefully.

The exam questions are:
${questionList}

For EVERY answer written on the sheet:
1. MATCH it to the correct question using the question number the student wrote
   - Be flexible: "5a" matches "5(a)", "Q3" matches "3", "11b" matches "11(b)"
   - If ambiguous, prefer the closest numbered question
2. TRANSCRIBE the student's full answer text accurately
3. Give the TIGHT bounding box around the answer region (integers 0-1000):
   - yMin: distance from top of page (0=top, 1000=bottom)
   - xMin: distance from left of page (0=left, 1000=right)
   - yMax: bottom of answer region
   - xMax: right of answer region
   - Include the question number label the student wrote as part of the region
4. Use the 1-indexed page number

Critical rules:
- Answers may appear in ANY ORDER on the sheet
- An answer spanning multiple pages: include one region object per page
- If you cannot match an answer to any question, set questionId to null
- The bounding box MUST tightly surround all the student's written text for that answer
- Do NOT merge separate answers together

Return ONLY valid JSON array, no markdown:
[
  {
    "questionId": "q1",
    "text": "The student wrote this answer here...",
    "regions": [
      {"page": 1, "yMin": 120, "xMin": 40, "yMax": 380, "xMax": 960}
    ]
  },
  {
    "questionId": "q2",
    "text": "Another answer spanning two pages",
    "regions": [
      {"page": 1, "yMin": 600, "xMin": 40, "yMax": 950, "xMax": 960},
      {"page": 2, "yMin": 20, "xMin": 40, "yMax": 200, "xMax": 960}
    ]
  }
]`

  const result = await model.generateContent([
    { inlineData: { mimeType: answerSheetMimeType, data: answerSheetBase64 } },
    prompt,
  ])

  const raw = parseJSON<Array<{
    questionId: string | null
    text: string
    regions: Array<{ page: number; yMin: number; xMin: number; yMax: number; xMax: number }>
  }>>(result.response.text(), [])

  const answeredIds = new Set(raw.map(a => a.questionId).filter(Boolean))

  const mapped: MappedAnswer[] = raw.map(a => ({
    questionId: a.questionId,
    text: a.text || '',
    regions: (a.regions || []).map(r => ({
      page: Math.max(1, r.page || 1),
      yMin: Math.max(0, Math.min(1000, r.yMin)),
      xMin: Math.max(0, Math.min(1000, r.xMin)),
      yMax: Math.max(0, Math.min(1000, r.yMax)),
      xMax: Math.max(0, Math.min(1000, r.xMax)),
    })),
    status: a.questionId ? 'answered' : 'unmatched',
  }))

  // Add unanswered entries for every question with no answer found
  questions.forEach(q => {
    if (!answeredIds.has(q.id)) {
      mapped.push({ questionId: q.id, text: '', regions: [], status: 'unanswered' })
    }
  })

  return mapped
}

export async function gradeAnswers(
  questions: Question[],
  answers: MappedAnswer[]
): Promise<MappedAnswer[]> {
  const model = getClient().getGenerativeModel({
    model: 'gemini-3.6-flash',
    generationConfig: { temperature: 0.3 },
  })

  const pairs = questions.map(q => {
    const ans = answers.find(a => a.questionId === q.id)
    return {
      questionId: q.id,
      number: q.number,
      question: q.text,
      answer: ans?.text?.trim() || '',
      status: ans?.status ?? 'unanswered',
      maxMarks: q.maxMarks ?? null,
    }
  })

  const prompt = `You are an experienced, fair teacher grading a student's exam.

Grade each question below. For unanswered questions (status: "unanswered" or empty answer), give score 0.

Questions and answers:
${JSON.stringify(pairs, null, 2)}

Return ONLY a valid JSON array:
[
  {
    "questionId": "q1",
    "score": 4,
    "maxScore": 5,
    "feedback": "Clear explanation of photosynthesis. Missing the role of chlorophyll for full marks."
  }
]

Grading rules:
- score must be >= 0 and <= maxScore
- If maxMarks is null, estimate maxScore based on complexity (1-10)
- No answer or empty answer = score 0, feedback = "Not attempted."
- Award partial credit for partially correct answers
- Keep feedback specific and constructive, 1-2 sentences
- Every questionId in the input must appear in the output`

  const result = await model.generateContent(prompt)
  const grades = parseJSON<Array<{
    questionId: string
    score: number
    maxScore: number
    feedback: string
  }>>(result.response.text(), [])

  return answers.map(answer => {
    const grade = grades.find(g => g.questionId === answer.questionId)
    if (!grade) return answer
    return {
      ...answer,
      score: Math.max(0, grade.score),
      maxScore: grade.maxScore,
      feedback: grade.feedback,
    }
  })
}
