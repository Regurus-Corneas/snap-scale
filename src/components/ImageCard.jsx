import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import TagBadge from './TagBadge'
import { useState, useRef, useEffect } from 'react'

export default function ImageCard({ imageUrl, filename, filesize, uploadedAt, tags, status, theme }) {
  const [isHovered, setIsHovered] = useState(false)
  const [parallaxTransform, setParallaxTransform] = useState('')
  const [ripples, setRipples] = useState([])
  const cardRef = useRef(null)
  const isTouchDevice = useRef(false)
  const prefersReducedMotion = useRef(false)

  const defaultBoxShadow = 'inset 0 22px 56px -36px rgba(255, 255, 255, .1), inset 0 4px 5px -4px rgba(255, 255, 255, .2), inset 0 -31px 34px -32px rgba(96, 68, 144, .06), inset 0 39px 50px -34px rgba(202, 172, 255, .06), inset 0 2px 9px rgba(154, 146, 210, .06), inset 0 1px 10px rgba(227, 222, 255, .04)'
  const hoverBoxShadow = '0 24px 48px rgba(0,0,0,0.35), inset 0 19px 28px -18px rgba(255, 255, 255, .18), inset 0 4px 6px -3px rgba(255, 255, 255, .35), inset 0 -51px 44px -42px rgba(96, 68, 144, .12), inset 0 59px 60px -32px rgba(202, 172, 255, .12), inset 0 4px 16px rgba(154, 146, 210, .12), inset 0 2px 25px rgba(227, 222, 255, .1)'

  useEffect(() => {
    isTouchDevice.current = window.matchMedia('(hover: none)').matches
    prefersReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  const handleMouseMove = (e) => {
    if (isTouchDevice.current || prefersReducedMotion.current) return

    const rect = cardRef.current.getBoundingClientRect()
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)

    setParallaxTransform(
      `translateY(-12px) scale(1.02) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`
    )
  }

  const handleMouseLeave = () => {
    setParallaxTransform('')
    setIsHovered(false)
  }

  const handleClick = (e) => {
    if (!cardRef.current) return

    const rect = cardRef.current.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height) * 1.2
    const x = e.clientX - rect.left - size / 2
    const y = e.clientY - rect.top - size / 2

    const newRipple = {
      id: Date.now(),
      x,
      y,
      size
    }

    setRipples(prev => [...prev.slice(-2), newRipple])

    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== newRipple.id))
    }, 600)
  }

  return (
    <motion.div
      ref={cardRef}
      initial={{ y: 20, opacity: 0 }}
      animate={status === 'processing' ? { y: 0, opacity: 1, scale: [1, 1.01, 1] } : { y: 0, opacity: 1 }}
      transition={status === 'processing' ? { y: { duration: 0.4, ease: 'easeOut' }, opacity: { duration: 0.4, ease: 'easeOut' }, scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' } } : { duration: 0.4, ease: 'easeOut' }}
      className="rounded-2xl overflow-hidden cursor-pointer relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{
        background: theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.55)',
        backdropFilter: 'blur(100px)',
        WebkitBackdropFilter: 'blur(100px)',
        border: `1px solid ${isHovered ? 'rgba(255, 72, 72, 0.95)' : (theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.7)')}`,
        borderTop: `1px solid ${isHovered ? 'rgb(255, 62, 62))' : (theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.7)')}`,
        boxShadow: isHovered ? hoverBoxShadow : defaultBoxShadow,
        transition: parallaxTransform ? 'none' : 'all 0.3s',
        transform: parallaxTransform || (isHovered ? 'translateY(-8px) scale(1.02)' : '')
      }}
    >
      {ripples.map(ripple => (
        <span
          key={ripple.id}
          style={{
            position: 'absolute',
            left: ripple.x + 'px',
            top: ripple.y + 'px',
            width: ripple.size + 'px',
            height: ripple.size + 'px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.18)',
            transform: 'scale(0)',
            pointerEvents: 'none',
            animation: 'ripple 600ms ease-out forwards',
            zIndex: 999
          }}
        />
      ))}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 60%)',
          padding: '12px'
        }}
      >
        <img
          src={imageUrl}
          alt={filename}
          className="w-full h-[140px] object-cover"
          style={{ borderRadius: '12px' }}
        />
        <div className="p-4">
        <h3 className="font-geist font-medium" style={{ color: 'var(--text-primary)' }}>
          {filename}
        </h3>
        <div className="mt-1 flex items-center gap-2 font-geist text-[12px]" style={{ color: 'var(--text-muted)' }}>
          <span>{filesize}</span>
          <span>•</span>
          <span>{uploadedAt}</span>
        </div>
        {status === 'processing' ? (
          <div className="mt-[10px] flex items-center gap-2">
            <Loader2 className="animate-spin" size={16} style={{ color: '#06b6d4' }} />
            <span className="font-geist text-sm" style={{ color: '#06b6d4' }}>
              Analyzing...
            </span>
          </div>
        ) : (
          <div className="mt-[10px] flex flex-wrap gap-[6px]">
            {tags.map((tag, index) => (
              <TagBadge key={index} label={tag} />
            ))}
          </div>
        )}
      </div>
      </div>
    </motion.div>
  )
}