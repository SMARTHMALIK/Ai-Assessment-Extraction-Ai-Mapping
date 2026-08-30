'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'

const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

interface Props {
  label: string
  file: File | null
  onFile: (file: File) => void
  onClear: () => void
}

function UploadIcon() {
  return (
    <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center mb-1">
      <svg className="w-5 h-5 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
      </svg>
    </div>
  )
}

function PdfIcon() {
  return (
    <div className="w-10 h-12 bg-red-500 rounded-lg flex flex-col items-center justify-center flex-shrink-0">
      <span className="text-white text-[10px] font-bold tracking-wide">PDF</span>
    </div>
  )
}

function ImageFileIcon() {
  return (
    <div className="w-10 h-12 bg-blue-500 rounded-lg flex flex-col items-center justify-center flex-shrink-0">
      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
  )
}

function FileIcon({ mimeType }: { mimeType: string }) {
  return mimeType.startsWith('image/') ? <ImageFileIcon /> : <PdfIcon />
}

export default function UploadZone({ label, file, onFile, onClear }: Props) {
  const onDrop = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (accepted: File[], rejected: any[]) => {
      if (rejected.length > 0) return
      if (accepted[0]) onFile(accepted[0])
    },
    [onFile]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    multiple: false,
    maxSize: MAX_SIZE,
  })

  const sizeMB = file ? (file.size / (1024 * 1024)).toFixed(1) : null

  return (
    <div
      {...(file ? {} : getRootProps())}
      className={`
        relative rounded-2xl border-2 border-dashed transition-all duration-200
        flex flex-col items-center justify-center min-h-[180px] px-6 py-8
        ${file
          ? 'bg-orange-50/40 border-orange-200 cursor-default'
          : isDragActive
          ? 'border-orange-400 bg-orange-50 cursor-copy'
          : 'bg-white border-orange-200 hover:border-orange-400 hover:bg-orange-50/30 cursor-pointer'
        }
      `}
    >
      {!file && <input {...getInputProps()} />}

      {file ? (
        /* Filled state */
        <div className="flex items-center gap-4 w-full">
          <FileIcon mimeType={file.type} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">{file.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{sizeMB} MB</p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onClear() }}
            className="w-6 h-6 rounded-full bg-orange-100 hover:bg-orange-200 flex items-center justify-center flex-shrink-0 transition-colors"
          >
            <svg className="w-3 h-3 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        /* Empty state */
        <div className="flex flex-col items-center gap-1.5 text-center">
          <UploadIcon />
          <div>
            <p className="text-sm font-semibold text-gray-700">
              Upload{' '}
              <span className="text-orange-500">{label}</span>
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Max 10MB</p>
          </div>
          {isDragActive && (
            <p className="text-xs text-orange-500 font-medium mt-1">Drop it here</p>
          )}
        </div>
      )}
    </div>
  )
}
