import { useRef, useState } from 'react'
import heic2any from 'heic2any'

const MAX_FILE_SIZE_MB = 50
const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024
const MAX_FILE_COUNT = 50

// Explicitly blocked MIME types — SVG can embed external resources and scripts
const BLOCKED_TYPES = new Set(['image/svg+xml'])
const BLOCKED_EXTS = ['.svg']

const isHeic = (file) =>
  file.type === 'image/heic' ||
  file.type === 'image/heif' ||
  file.name.toLowerCase().endsWith('.heic') ||
  file.name.toLowerCase().endsWith('.heif')

const isBlocked = (file) =>
  BLOCKED_TYPES.has(file.type) ||
  BLOCKED_EXTS.some(ext => file.name.toLowerCase().endsWith(ext))

const sanitizeName = (name) =>
  name.replace(/[^\w.\-\s]/g, '').slice(0, 255) || 'image'

export default function ImageUploader({ onImagesAdded }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [converting, setConverting] = useState(false)
  const [error, setError] = useState(null)

  const processFiles = async (files) => {
    setError(null)
    const all = Array.from(files)

    // Enforce file count limit
    if (all.length > MAX_FILE_COUNT) {
      setError(`Please upload ${MAX_FILE_COUNT} photos or fewer at a time.`)
      return
    }

    // Filter to valid image files, rejecting blocked types and oversized files
    const rejected = []
    const fileList = all.filter(f => {
      if (isBlocked(f)) { rejected.push(`${f.name} (SVG not allowed)`); return false }
      if (f.size > MAX_FILE_SIZE) { rejected.push(`${f.name} (over ${MAX_FILE_SIZE_MB} MB)`); return false }
      return f.type.startsWith('image/') || isHeic(f)
    })

    if (rejected.length) {
      setError(`Skipped: ${rejected.join(', ')}`)
    }
    if (!fileList.length) return

    setConverting(true)
    const results = []
    for (const f of fileList) {
      try {
        let url
        if (isHeic(f)) {
          const blob = await heic2any({ blob: f, toType: 'image/jpeg', quality: 0.85 })
          url = URL.createObjectURL(Array.isArray(blob) ? blob[0] : blob)
        } else {
          url = URL.createObjectURL(f)
        }
        results.push({
          id: crypto.randomUUID(),
          url,
          name: sanitizeName(f.name),
          rotation: (Math.random() - 0.5) * 16,
        })
      } catch {
        setError(prev => prev
          ? `${prev}; failed to process ${f.name}`
          : `Failed to process ${f.name}`)
      }
    }
    setConverting(false)
    if (results.length) onImagesAdded(results)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    processFiles(e.dataTransfer.files)
  }

  const handleChange = (e) => processFiles(e.target.files)

  return (
    <div
      className={`uploader${dragging ? ' uploader--drag' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      aria-label="Upload images"
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,.heic,.heif"
        onChange={handleChange}
        style={{ display: 'none' }}
      />
      <div className="uploader-icon">{converting ? '⏳' : dragging ? '💝' : '📷'}</div>
      <p className="uploader-text">
        {converting ? 'Converting HEIC…' : dragging ? 'Drop your memories here!' : 'Click or drag photos to add them'}
      </p>
      <p className="uploader-hint">JPG, PNG, GIF, WEBP, HEIC — up to {MAX_FILE_COUNT} files, {MAX_FILE_SIZE_MB} MB each</p>
      {error && <p className="uploader-error" role="alert">{error}</p>}
      <style>{`
        .uploader {
          border: 3px dashed #f8c8d4;
          border-radius: 20px;
          padding: 40px 30px;
          text-align: center;
          cursor: pointer;
          background: rgba(255,255,255,0.8);
          transition: all 0.25s ease;
          margin-bottom: 40px;
          user-select: none;
          backdrop-filter: blur(4px);
        }
        .uploader:hover, .uploader--drag {
          border-color: #c0395a;
          background: rgba(248, 200, 212, 0.25);
          transform: scale(1.01);
          box-shadow: 0 8px 32px rgba(192,57,90,0.12);
        }
        .uploader-icon { font-size: 3rem; margin-bottom: 12px; }
        .uploader-text {
          font-family: 'Dancing Script', cursive;
          font-size: 1.5rem;
          color: #c0395a;
          margin-bottom: 6px;
        }
        .uploader-hint {
          font-size: 0.85rem;
          color: #b0708a;
        }
        .uploader-error {
          margin-top: 8px;
          font-size: 0.82rem;
          color: #c0395a;
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}
