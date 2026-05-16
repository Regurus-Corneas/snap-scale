import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { useState, useEffect } from 'react'
import AboutModal from './AboutModal'

export default function Header({ toggleTheme, theme }) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isAboutOpen, setIsAboutOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      <div
        className="fixed z-[100] flex items-center justify-center w-full"
        style={{
          top: isScrolled ? '14px' : '28px'
        }}
      >
        <motion.nav
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            width: '600px',
            padding: isScrolled ? '10px 24px' : '14px 28px',
            borderRadius: '60px',
            background: isScrolled ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(30px)',
            WebkitBackdropFilter: 'blur(30px)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.06)',
            transition: 'all 0.3s ease'
          }}
        >
          <div className="relative" style={{ borderRadius: 'inherit' }}>
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(120deg, rgba(255,255,255,0.12), transparent 40%)',
                opacity: '0.25',
                borderRadius: 'inherit'
              }}
            />
            <div className="relative flex items-center">
              <div
                className="flex items-center"
                style={{
                  minWidth: '220px',
                  justifyContent: 'flex-start'
                }}
              >
                <button
                  onClick={() => setIsAboutOpen(true)}
                  className="font-geist"
                  style={{
                    height: '38px',
                    borderRadius: '50px',
                    border: 'none',
                    background: 'linear-gradient(247deg, #7c3aed 0%, #06b6d4 100%)',
                    color: 'white',
                    fontSize: '13px',
                    fontWeight: '500',
                    padding: '0 18px',
                    cursor: 'pointer',
                    boxShadow: 'inset 0px -1px 15px -3px rgba(255,255,255,0.4)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.filter = 'brightness(1.1)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.filter = 'brightness(1)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  About
                </button>
                <div style={{ width: '10px' }} />
                <button
                  onClick={toggleTheme}
                  className="flex items-center justify-center px-[14px] py-2 rounded-[999px]"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.12)'
                  }}
                >
                  <AnimatePresence mode="wait">
                    {theme === 'dark' ? (
                      <motion.div
                        key="sun"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Sun size={18} style={{ color: 'var(--text-primary)' }} />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="moon"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Moon size={18} style={{ color: 'var(--text-primary)' }} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              </div>
              <div
                className="flex items-center"
                style={{
                  flex: 1,
                  justifyContent: 'center'
                }}
              >
                <span className="font-geist" style={{ color: theme === 'dark' ? 'white' : 'black', fontWeight: '600', fontSize: '15px' }}>Snap</span>
                <span
                  className="font-geist"
                  style={{
                    background: 'linear-gradient(247deg, #7c3aed 0%, #06b6d4 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    fontWeight: '600',
                    fontSize: '15px'
                  }}
                >
                  -Scale
                </span>
              </div>
              <div
                className="flex items-center"
                style={{
                  minWidth: '220px',
                  justifyContent: 'flex-end'
                }}
              >
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.12)'
                }}>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="text-sm font-geist" style={{ color: 'var(--text-muted)' }}>AWS Connected</span>
                </div>
              </div>
            </div>
          </div>
        </motion.nav>
      </div>
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
    </>
  )
}