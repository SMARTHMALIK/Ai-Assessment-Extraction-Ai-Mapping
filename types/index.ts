export interface Question {
  id: string
  number: string
  text: string
  maxMarks?: number
}

export interface AnswerRegion {
  page: number
  yMin: number
  xMin: number
  yMax: number
  xMax: number
}

export interface MappedAnswer {
  questionId: string | null
  text: string
  regions: AnswerRegion[]
  score?: number
  maxScore?: number
  feedback?: string
  status: 'answered' | 'unanswered' | 'unmatched'
}

export interface ProcessingResult {
  id: string
  questions: Question[]
  answers: MappedAnswer[]
  answerSheetBase64: string
  answerSheetMimeType: string
  totalScore?: number
  totalMaxScore?: number
  overallFeedback?: string
}
