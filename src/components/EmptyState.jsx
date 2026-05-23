import { motion } from 'framer-motion'
import { UploadCloud } from 'lucide-react'

export default function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center gap-4"
      style={{ minHeight: '300px' }}
    >
      <UploadCloud size={80} color="#64748b" strokeWidth={1.5} />
      <p
        className="font-geist font-semibold"
        style={{ color: '#f1f5f9', fontSize: '24px' }}
      >
        No images processed yet
      </p>
      <p
        className="font-geist"
        style={{ color: '#64748b', fontSize: '16px' }}
      >
        Upload an image above to see AI-powered analysis
      </p>
    </motion.div>
  )
}
