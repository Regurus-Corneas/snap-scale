import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { UploadCloud } from 'lucide-react'

export default function Dropzone({ theme, onUploadComplete }) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)
  const progressRef = useRef(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = async (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      await uploadFile(file)
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (file) {
      await uploadFile(file)
    }
  }

  useEffect(() => {
    if (!isUploading) {
      setProgress(0)
      return
    }
    setProgress(0)
    progressRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev
        if (prev < 30) return prev + 2
        if (prev < 80) return prev + 0.8
        return prev + 0.3
      })
    }, 50)
    return () => clearInterval(progressRef.current)
  }, [isUploading])

  const uploadFile = async (file) => {
    setIsUploading(true)
    setError(null)
    try {
      const { getPresignedUrl, uploadToS3 } = await import('../api')
      const { presignedUrl, key } = await getPresignedUrl(file.name, file.type)
      console.log('Got presigned URL for key:', key)
      await uploadToS3(presignedUrl, file)
      setProgress(100)
      console.log('Upload completed')
      onUploadComplete()
    } catch (err) {
      console.error('Upload error:', err)
      setError(err.message)
    } finally {
      setTimeout(() => setIsUploading(false), 400)
    }
  }

  return (
    <div className="w-[600px] mx-auto">
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative h-[280px] rounded-2xl cursor-pointer transition-all duration-300"
        style={{
          backgroundColor: 'rgba(255,255,255,0.03)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: `2px dashed ${isDragging ? 'rgba(180,50,100,0.6)' : (theme === 'dark' ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.3)')}`,
          borderTop: `2px dashed ${isDragging ? 'rgba(180,50,100,0.6)' : (theme === 'dark' ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.3)')}`,
          borderRadius: '16px',
          boxShadow: isDragging ? '0 0 40px rgba(139,0,50,0.25)' : 'none',
          transition: 'all 0.3s'
        }}
      >
        <div className="flex flex-col items-center justify-center h-full gap-4">
          {isUploading ? (
            <>
              <div className="relative" style={{ width: 80, height: 80 }}>
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="4"
                  />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={213.6}
                    strokeDashoffset={213.6 - (213.6 * progress) / 100}
                    initial={{ strokeDashoffset: 213.6 }}
                    animate={{ strokeDashoffset: 213.6 - (213.6 * progress) / 100 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    transform="rotate(-90 40 40)"
                  />
                </svg>
                <div
                  className="absolute inset-0 flex items-center justify-center font-geist font-semibold text-sm"
                  style={{ color: '#06b6d4' }}
                >
                  {Math.round(progress)}%
                </div>
              </div>
              <p className="font-geist font-medium" style={{ color: '#06b6d4' }}>
                Uploading...
              </p>
            </>
          ) : (
            <>
              <motion.div
                animate={isDragging ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                transition={{ duration: 0.5, repeat: isDragging ? Infinity : 0 }}
              >
                <UploadCloud
                  size={40}
                  color={isDragging ? '#06b6d4' : 'var(--text-muted)'}
                />
              </motion.div>
              <p
                className="font-geist transition-colors duration-300"
                style={{ color: isDragging ? '#06b6d4' : 'var(--text-muted)' }}
              >
                {error ? 'Error uploading image' : 'Drop an image to analyze'}
              </p>
              <p
                className="font-geist text-sm transition-colors duration-300"
                style={{ color: error ? '#ef4444' : (isDragging ? '#06b6b4' : 'var(--text-muted)') }}
              >
                {error ? error : 'Supports JPG, PNG, WEBP'}
              </p>
            </>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  )
}