'use client'

import { ProcessingResult } from '@/types'

interface Props {
  result: ProcessingResult
}

export default function GradingSummary({ result }: Props) {
  const { questions, answers, totalScore = 0, totalMaxScore = 0 } = result
  const percent = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0

  const answered = answers.filter(a => a.status === 'answered').length
  const unanswered = answers.filter(a => a.status === 'unanswered').length
  const unmatched = answers.filter(a => a.status === 'unmatched').length

  const grade =
    percent >= 90 ? 'A+' :
    percent >= 80 ? 'A' :
    percent >= 70 ? 'B' :
    percent >= 60 ? 'C' :
    percent >= 50 ? 'D' : 'F'

  const gradeColor =
    percent >= 70 ? 'text-emerald-600' :
    percent >= 50 ? 'text-amber-600' : 'text-red-600'

  return (
    <div className="p-4 border-b border-gray-100 bg-gradient-to-br from-violet-50 to-white">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Score</h3>
          {totalMaxScore > 0 ? (
            <p className="text-2xl font-bold text-gray-800 mt-0.5">
              {totalScore}
              <span className="text-base font-medium text-gray-400">/{totalMaxScore}</span>
            </p>
          ) : (
            <p className="text-sm text-gray-400 mt-1">Marks not specified</p>
          )}
        </div>
        {totalMaxScore > 0 && (
          <div className="text-right">
            <p className={`text-3xl font-black ${gradeColor}`}>{grade}</p>
            <p className="text-xs text-gray-400">{percent}%</p>
          </div>
        )}
      </div>

      {totalMaxScore > 0 && (
        <div className="w-full bg-gray-100 rounded-full h-1.5 mb-3">
          <div
            className={`h-1.5 rounded-full transition-all ${
              percent >= 70 ? 'bg-emerald-500' : percent >= 50 ? 'bg-amber-500' : 'bg-red-500'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-white rounded-lg p-2 shadow-sm">
          <p className="text-lg font-bold text-emerald-600">{answered}</p>
          <p className="text-[10px] text-gray-400 font-medium">Answered</p>
        </div>
        <div className="bg-white rounded-lg p-2 shadow-sm">
          <p className="text-lg font-bold text-red-500">{unanswered}</p>
          <p className="text-[10px] text-gray-400 font-medium">Skipped</p>
        </div>
        <div className="bg-white rounded-lg p-2 shadow-sm">
          <p className="text-lg font-bold text-amber-500">{unmatched}</p>
          <p className="text-[10px] text-gray-400 font-medium">Unmatched</p>
        </div>
      </div>
    </div>
  )
}
