
import React, { useEffect, useState } from 'react';

const StarryBackground: React.FC = () => {
  const [stars, setStars] = useState<React.ReactNode[]>([]);

  useEffect(() => {
    const starCount = window.innerWidth < 768 ? 80 : 150;
    const newStars = Array.from({ length: starCount }).map((_, i) => {
      const size = Math.random() * 2 + 0.5;
      const duration = Math.random() * 3 + 2;
      const delay = Math.random() * 5;
      const style: React.CSSProperties = {
        position: 'absolute',
        background: 'white',
        borderRadius: '50%',
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        width: `${size}px`,
        height: `${size}px`,
        animation: `twinkle ${duration}s infinite ease-in-out`,
        animationDelay: `${delay}s`,
      };
      return <div key={i} style={style}></div>;
    });
    setStars(newStars);
  }, []);

  return (
    <>
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
      `}</style>
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        {stars}
      </div>
    </>
  );
};

export default StarryBackground;
