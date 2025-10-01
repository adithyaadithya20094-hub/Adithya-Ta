
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  pulse?: boolean;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', pulse = false, className, ...props }) => {
  const baseClasses = "px-5 py-2.5 rounded-full font-orbitron text-sm font-medium cursor-pointer transition-all duration-300 ease-in-out uppercase tracking-wider flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1c1642] focus:ring-[#764ba2]";
  
  const variantClasses = {
    primary: "bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white hover:opacity-90 active:scale-95 hover:shadow-lg hover:shadow-[#667eea]/40",
    secondary: "bg-transparent border-2 border-[#667eea] text-[#667eea] hover:bg-[#667eea] hover:text-white active:scale-95 hover:shadow-lg hover:shadow-[#667eea]/30",
  };

  const pulseClass = pulse ? 'animate-pulse-strong' : '';

  return (
    <>
    <style>{`
      @keyframes pulse-strong {
        0%, 100% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4); }
        70% { box-shadow: 0 0 0 10px rgba(102, 126, 234, 0); }
      }
      .animate-pulse-strong {
        animation: pulse-strong 2s infinite;
      }
    `}</style>
    <button className={`${baseClasses} ${variantClasses[variant]} ${pulseClass} ${className}`} {...props}>
      {children}
    </button>
    </>
  );
};

export default Button;
