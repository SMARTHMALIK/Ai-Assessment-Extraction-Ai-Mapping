import { NextRequest, NextResponse } from 'next/server'
import { gradeAnswers } from '@/lib/gemini'
import { Question, MappedAnswer } from '@/types'

export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { questions: Question[]; answers: MappedAnswer[] }
    const { questions, answers } = body

    if (!questions?.length || !answers?.length) {
      return NextResponse.json({ error: 'questions and answers are required' }, { status: 400 })
    }

    const graded = await gradeAnswers(questions, answers)
    const totalScore = graded.reduce((sum, a) => sum + (a.score ?? 0), 0)
    const totalMaxScore = graded.reduce((sum, a) => sum + (a.maxScore ?? 0), 0)

    return NextResponse.json({ answers: graded, totalScore, totalMaxScore })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Grading failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
