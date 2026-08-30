import { NextRequest, NextResponse } from 'next/server'
import { extractQuestions } from '@/lib/gemini'

export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const questionPaper = formData.get('questionPaper') as File | null
    if (!questionPaper) {
      return NextResponse.json({ error: 'questionPaper file is required' }, { status: 400 })
    }

    const buffer = await questionPaper.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')
    const mimeType = questionPaper.type || 'application/pdf'

    const questions = await extractQuestions(base64, mimeType)
    if (questions.length === 0) {
      return NextResponse.json(
        { error: 'Could not extract any questions. Please check the file.' },
        { status: 422 }
      )
    }

    return NextResponse.json({ questions })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Question extraction failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
