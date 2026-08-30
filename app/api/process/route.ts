import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { extractQuestions, extractAndMapAnswers, gradeAnswers } from '@/lib/gemini'

export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const questionPaper = formData.get('questionPaper') as File | null
    const answerSheet = formData.get('answerSheet') as File | null

    if (!questionPaper || !answerSheet) {
      return NextResponse.json({ error: 'Both files are required' }, { status: 400 })
    }

    const [qpBuffer, asBuffer] = await Promise.all([
      questionPaper.arrayBuffer(),
      answerSheet.arrayBuffer(),
    ])

    const qpBase64 = Buffer.from(qpBuffer).toString('base64')
    const asBase64 = Buffer.from(asBuffer).toString('base64')
    const qpMime = questionPaper.type || 'application/pdf'
    const asMime = answerSheet.type || 'application/pdf'

    const questions = await extractQuestions(qpBase64, qpMime)

    if (questions.length === 0) {
      return NextResponse.json(
        { error: 'Could not extract any questions from the question paper. Please check the file.' },
        { status: 422 }
      )
    }

    let answers = await extractAndMapAnswers(asBase64, asMime, questions)
    answers = await gradeAnswers(questions, answers)

    const totalScore = answers.reduce((sum, a) => sum + (a.score ?? 0), 0)
    const totalMaxScore = answers.reduce((sum, a) => sum + (a.maxScore ?? 0), 0)

    return NextResponse.json({
      id: uuidv4(),
      questions,
      answers,
      answerSheetBase64: asBase64,
      answerSheetMimeType: asMime,
      totalScore,
      totalMaxScore,
    })
  } catch (error) {
    console.error('[/api/process]', error)
    const message = error instanceof Error ? error.message : 'Processing failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
