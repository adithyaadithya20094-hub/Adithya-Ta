import React from 'react';

const Footer: React.FC = () => {
  return (
    <>
      <style>{`
        @keyframes marquee-animation {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-100%); }
        }
        .marquee-content {
          animation: marquee-animation 15s linear infinite;
          display: inline-block;
          padding-left: 100%;
          white-space: nowrap;
        }
      `}</style>
      <footer className="text-center py-4 md:py-6">
        <p className="text-xs md:text-sm opacity-70">
          Bhartiya Antariksh Station (BAS) 
        </p>
        {/* FIX: Replaced deprecated <marquee> tag with a CSS-animated element to fix JSX error and maintain scrolling effect. */}
        <div className="w-full overflow-x-hidden">
          <div className="marquee-content">
            <b>• AI Voice Assistant • Confidential &amp; Secure</b>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
