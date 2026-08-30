import { ProcessingResult } from '@/types'

// Module-level store: survives client-side navigation, no size limit
const resultStore = new Map<string, ProcessingResult>()

export function saveResult(id: string, result: ProcessingResult): void {
  resultStore.set(id, result)
  try {
    sessionStorage.setItem(`result_${id}`, JSON.stringify(result))
  } catch {
    // QuotaExceededError for large PDFs — in-memory store is sufficient
  }
}

export function getResult(id: string): ProcessingResult | null {
  if (resultStore.has(id)) return resultStore.get(id)!
  try {
    const raw = sessionStorage.getItem(`result_${id}`)
    if (raw) {
      const result = JSON.parse(raw) as ProcessingResult
      resultStore.set(id, result)
      return result
    }
  } catch {
    // ignore parse errors
  }
  return null
}
