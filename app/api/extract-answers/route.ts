import { NextRequest, NextResponse } from 'next/server'
import { extractAndMapAnswers } from '@/lib/gemini'
import { Question } from '@/types'

export const maxDuration = 120

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const answerSheet = formData.get('answerSheet') as File | null
    const questionsRaw = formData.get('questions') as string | null

    if (!answerSheet || !questionsRaw) {
      return NextResponse.json({ error: 'answerSheet and questions are required' }, { status: 400 })
    }

    const questions: Question[] = JSON.parse(questionsRaw)
    const buffer = await answerSheet.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')
    const mimeType = answerSheet.type || 'application/pdf'

    const answers = await extractAndMapAnswers(base64, mimeType, questions)

    return NextResponse.json({ answers, answerSheetBase64: base64, answerSheetMimeType: mimeType })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Answer extraction failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
