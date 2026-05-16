import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { UploadCloud } from 'lucide-react'

export default function Dropzone({ theme }) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      console.log('Dropped file:', file)
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      console.log('Selected file:', file)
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
            Drop an image to analyze
          </p>
          <p
            className="font-geist text-sm transition-colors duration-300"
            style={{ color: isDragging ? '#06b6d4' : 'var(--text-muted)' }}
          >
            Supports JPG, PNG, WEBP
          </p>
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