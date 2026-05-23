import Header from './components/Header'
import Dropzone from './components/Dropzone'
import ImageCard from './components/ImageCard'
import EmptyState from './components/EmptyState'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

function App() {
  const [theme, setTheme] = useState('dark')
  const [images, setImages] = useState([])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const loadImages = async () => {
    try {
      const { fetchImages } = await import('./api')
      const data = await fetchImages()
      console.log('Fetched images data:', data)
      const imagesArray = Array.isArray(data) ? data : (data.images || [])
      console.log('Setting images array:', imagesArray)
      setImages(imagesArray)
    } catch (error) {
      console.error('Failed to load images:', error)
    }
  }

  useEffect(() => {
    loadImages()
  }, [])

  const handleUploadComplete = () => {
    let pollCount = 0
    const pollInterval = setInterval(() => {
      loadImages()
      pollCount++
      if (pollCount >= 10) {
        clearInterval(pollInterval)
      }
    }, 3000)
  }

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className="min-h-screen font-geist relative">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: theme === 'dark'
            ? 'url(https://images.unsplash.com/photo-1760224254191-16a7cf659ad1?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)'
            : 'url(https://images.unsplash.com/photo-1778468241711-b6795c3712f0?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          zIndex: 0,
          transition: 'background-image 0.4s ease'
        }}
      />
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backdropFilter: 'blur(70px)',
          WebkitBackdropFilter: 'blur(70px)',
          background: theme === 'dark' ? 'rgba(15,15,15,0.55)' : 'rgba(244,244,248,0.45)',
          zIndex: 1
        }}
      />
      <div className="relative z-2 flex flex-col">
        <Header toggleTheme={toggleTheme} theme={theme} />
        <div
          className="flex-1 overflow-y-scroll"
          style={{
            scrollSnapType: 'y mandatory',
            height: '100vh'
          }}
        >
          <section
            className="flex items-center justify-center"
            style={{
              scrollSnapAlign: 'start',
              height: '100vh',
              paddingLeft: '17px'
            }}
          >
            <Dropzone theme={theme} onUploadComplete={handleUploadComplete} />
          </section>
          <section
            className="container mx-auto px-4 py-8"
            style={{
              scrollSnapAlign: 'start',
              minHeight: '100vh',
              paddingTop: '130px'
            }}
          >
            <div className="p-10">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="font-geist text-[18px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Processed Images
                </h2>
                <span
                  className="px-[10px] py-[2px] rounded-[999px] text-[12px] font-geist"
                  style={{
                    backgroundColor: 'rgba(124,58,237,0.15)',
                    border: '1px solid rgba(124,58,237,0.4)',
                    color: '#a78bfa'
                  }}
                >
                  {images.length}
                </span>
              </div>
              {images.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {images.map((image, index) => {
                    const thumbnailUrl = `https://${import.meta.env.VITE_BUCKET_NAME}.s3.${import.meta.env.VITE_REGION}.amazonaws.com/${image.thumbnailKey}`
                    console.log("Thumbnail URL:", thumbnailUrl)
                    return (
                      <motion.div
                        key={image.imageId}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.1, ease: 'easeOut' }}
                      >
                        <ImageCard
                          imageUrl={thumbnailUrl}
                          filename={image.filename}
                          filesize={image.filesize}
                          uploadedAt={image.uploadedAt}
                          tags={image.tags || []}
                          status={image.status}
                          theme={theme}
                        />
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default App
