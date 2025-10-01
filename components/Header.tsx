
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center py-4 md:py-6">
      <h1 className="font-orbitron text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#667eea] via-[#764ba2] to-[#f093fb] text-transparent bg-clip-text text-glow">
        MAITRI
      </h1>
      <p className="text-sm md:text-base opacity-80 max-w-md mx-auto mt-2 leading-relaxed">
        AI Voice Companion for Psychological & Physical Well-Being
      </p>
    </header>
  );
};

export default Header;
