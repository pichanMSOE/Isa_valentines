import { useState } from 'react'

const HEARTS = ['❤️', '💕', '💗', '💖', '💓', '🌹']

function Heart({ id, x, size, duration, delay, emoji }) {
  return (
    <div
      key={id}
      style={{
        position: 'fixed',
        left: `${x}%`,
        bottom: '-60px',
        fontSize: `${size}px`,
        animationName: 'floatUp',
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
        animationTimingFunction: 'ease-in',
        animationIterationCount: 'infinite',
        animationFillMode: 'both',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.6,
      }}
    >
      {emoji}
    </div>
  )
}

export default function FloatingHearts() {
  const [hearts] = useState(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: 14 + Math.random() * 20,
      duration: 8 + Math.random() * 10,
      delay: Math.random() * 12,
      emoji: HEARTS[Math.floor(Math.random() * HEARTS.length)],
    }))
  )

  return (
    <>
      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0) rotate(0deg); opacity: 0.6; }
          50% { opacity: 0.4; }
          100% { transform: translateY(-110vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
      {hearts.map(h => <Heart key={h.id} {...h} />)}
    </>
  )
}
