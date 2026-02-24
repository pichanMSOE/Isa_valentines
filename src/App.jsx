import { useState, useEffect } from 'react'
import FloatingHearts from './components/FloatingHearts'
import ImageUploader from './components/ImageUploader'
import CollageGrid from './components/CollageGrid'
import { loadImages, saveImage, deleteImage } from './db'
import './App.css'

function App() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)

  // Restore persisted images on mount; revoke all Object URLs on unmount
  useEffect(() => {
    let urls = []
    loadImages()
      .then(imgs => {
        urls = imgs.map(i => i.url)
        setImages(imgs)
      })
      .finally(() => setLoading(false))
    return () => urls.forEach(u => URL.revokeObjectURL(u))
  }, [])

  const addImages = (newImgs) => {
    setImages(prev => [...prev, ...newImgs])
    newImgs.forEach(saveImage)
  }

  const removeImage = (id) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id)
      if (img) URL.revokeObjectURL(img.url)
      return prev.filter(i => i.id !== id)
    })
    deleteImage(id)
  }

  return (
    <div className="app">
      <FloatingHearts />
      <header className="app-header">
        <h1 className="app-title">Our Valentine's Memories</h1>
        <p className="app-subtitle">💕 Upload your favorite moments 💕</p>
      </header>
      <main className="app-main">
        <ImageUploader onImagesAdded={addImages} />
        {loading
          ? <p className="app-loading">Loading your memories… 💕</p>
          : <CollageGrid images={images} onRemove={removeImage} />
        }
      </main>
    </div>
  )
}

export default App
