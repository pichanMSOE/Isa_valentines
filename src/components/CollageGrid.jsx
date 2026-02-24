import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

function Lightbox({ img, onClose }) {
  return (
    <AnimatePresence>
      {img && (
        <motion.div
          className="lightbox-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="lightbox-content"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img src={img.url} alt={img.name} />
            <button className="lightbox-close" onClick={onClose} aria-label="Close">×</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function CollageGrid({ images, onRemove }) {
  const [lightboxImg, setLightboxImg] = useState(null)

  if (!images.length) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#d4a0b0' }}>
        <p style={{ fontFamily: "'Dancing Script', cursive", fontSize: '1.8rem', marginBottom: 8 }}>
          Your memories will appear here 🌹
        </p>
        <p style={{ fontSize: '0.95rem' }}>Add some photos above to create your collage</p>
      </div>
    )
  }

  return (
    <>
      <style>{`
        .collage-grid {
          columns: 2;
          column-gap: 24px;
          padding-bottom: 40px;
        }
        @media (min-width: 600px) { .collage-grid { columns: 3; } }
        @media (min-width: 900px) { .collage-grid { columns: 4; } }

        .photo-card {
          break-inside: avoid;
          margin-bottom: 24px;
          display: inline-block;
          width: 100%;
          position: relative;
        }
        .photo-card-inner {
          background: #fff;
          border-radius: 4px;
          padding: 10px 10px 40px;
          box-shadow: 3px 4px 12px rgba(0,0,0,0.14), 0 1px 3px rgba(0,0,0,0.08);
          position: relative;
          overflow: hidden;
          cursor: zoom-in;
        }
        .photo-card-inner img {
          width: 100%;
          height: auto;
          display: block;
          border-radius: 2px;
          pointer-events: none;
        }
        .photo-caption {
          position: absolute;
          bottom: 8px;
          left: 0; right: 0;
          text-align: center;
          font-family: 'Dancing Script', cursive;
          font-size: 1rem;
          color: #c0395a;
          pointer-events: none;
        }
        .remove-btn {
          position: absolute;
          top: 4px;
          right: 6px;
          background: none;
          border: none;
          font-size: 18px;
          line-height: 1;
          color: #c0395a;
          cursor: pointer;
          opacity: 0;
          transition: opacity 0.2s, color 0.2s;
          z-index: 10;
          padding: 2px 4px;
        }
        .photo-card-inner:hover .remove-btn {
          opacity: 1;
        }
        .remove-btn:hover { color: #8b0000; }
        .heart-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, rgba(240,100,130,0.18) 0%, transparent 70%);
          pointer-events: none;
          border-radius: 4px;
          opacity: 0;
          transition: opacity 0.3s;
        }
        .photo-card-inner:hover .heart-glow {
          opacity: 1;
        }

        /* Lightbox */
        .lightbox-overlay {
          position: fixed;
          inset: 0;
          background: rgba(20, 0, 8, 0.82);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(6px);
        }
        .lightbox-content {
          position: relative;
          max-width: 90vw;
          max-height: 90vh;
        }
        .lightbox-content img {
          display: block;
          max-width: 90vw;
          max-height: 88vh;
          border-radius: 6px;
          box-shadow: 0 24px 80px rgba(0,0,0,0.6);
          object-fit: contain;
        }
        .lightbox-close {
          position: absolute;
          top: -16px;
          right: -16px;
          background: none;
          border: none;
          color: #fff;
          font-size: 2rem;
          line-height: 1;
          cursor: pointer;
          opacity: 0.75;
          transition: opacity 0.15s;
          padding: 4px 8px;
        }
        .lightbox-close:hover { opacity: 1; }
      `}</style>

      <Lightbox img={lightboxImg} onClose={() => setLightboxImg(null)} />

      <div className="collage-grid">
        <AnimatePresence>
          {images.map((img, i) => (
            <motion.div
              key={img.id}
              className="photo-card"
              initial={{ opacity: 0, scale: 0.7, rotate: img.rotation }}
              animate={{ opacity: 1, scale: 1, rotate: img.rotation }}
              exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.25 } }}
              transition={{ duration: 0.45, delay: i * 0.05, type: 'spring', stiffness: 180, damping: 18 }}
              whileHover={{
                scale: 1.12,
                rotate: 0,
                zIndex: 50,
                transition: { duration: 0.22 },
              }}
              style={{ zIndex: 1 }}
            >
              <div className="photo-card-inner" onClick={() => setLightboxImg(img)}>
                <div className="heart-glow" />
                <img src={img.url} alt={img.name} />
                <span className="photo-caption">❤️</span>
                <motion.button
                  className="remove-btn"
                  onClick={(e) => { e.stopPropagation(); onRemove(img.id) }}
                  title="Remove photo"
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.85 }}
                >
                  ×
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
