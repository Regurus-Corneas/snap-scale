import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

export default function AboutModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 flex items-center justify-center z-[200]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0"
          style={{ background: 'rgba(0,0,0,0.6)' }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className="relative max-w-[480px] w-full mx-4"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'rgba(255,255,255,0.07)',
            backdropFilter: 'blur(100px)',
            WebkitBackdropFilter: 'blur(100px)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '24px',
            padding: '40px'
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
            style={{ color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
          <h2
            className="font-geist font-semibold text-[24px] mb-4"
            style={{
              background: 'linear-gradient(247deg, #7c3aed 0%, #06b6d4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}
          >
            About Snap-Scale
          </h2>
          <p
            className="font-geist text-[15px] leading-relaxed mb-6"
            style={{ color: 'var(--text-primary)' }}
          >
            Snap-Scale is a serverless image intelligence dashboard built on AWS. Upload an image and watch it flow through a fully automated cloud pipeline — S3 storage, Lambda processing, Rekognition AI tagging, and DynamoDB persistence. Built to demonstrate real-world AWS serverless architecture.
          </p>
          <div className="flex flex-wrap gap-2">
            {['React', 'AWS Lambda', 'S3', 'DynamoDB', 'Rekognition', 'SST'].map((tech) => (
              <span
                key={tech}
                className="px-[10px] py-[2px] rounded-[999px] text-[12px] font-geist"
                style={{
                  backgroundColor: 'rgba(6,182,212,0.15)',
                  border: '1px solid rgba(6,182,212,0.4)',
                  color: '#06b6d4'
                }}
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
