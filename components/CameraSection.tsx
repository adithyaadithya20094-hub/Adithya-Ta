

import React from 'react';
import { Emotion, SystemStatus, EmotionProfile } from '../types';
import Button from './Button';
import Icon from './Icon';

interface CameraSectionProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  emotion: Emotion;
  emotionProfile: EmotionProfile;
  status: SystemStatus;
  isMonitoring: boolean;
  onStart: () => void;
  onStop: () => void;
}

const statusConfig = {
    active: { text: 'Active', color: 'bg-green-400' },
    inactive: { text: 'Inactive', color: 'bg-red-500' },
    error: { text: 'Error', color: 'bg-yellow-400' },
    loading: { text: 'Loading...', color: 'bg-blue-400 animate-pulse' },
};

const emotionStyles: Record<Emotion, { color: string; start: string; end: string }> = {
    happy: { color: '#facc15', start: 'rgba(250, 204, 21, 0.6)', end: 'rgba(250, 204, 21, 0)' }, // yellow-400
    sad: { color: '#60a5fa', start: 'rgba(96, 165, 250, 0.6)', end: 'rgba(96, 165, 250, 0)' },   // blue-400
    angry: { color: '#f87171', start: 'rgba(248, 113, 113, 0.7)', end: 'rgba(248, 113, 113, 0)' },    // red-400
    neutral: { color: '#e5e7eb', start: 'rgba(229, 231, 235, 0.2)', end: 'rgba(229, 231, 235, 0)' }, // gray-200
    surprised: { color: '#818cf8', start: 'rgba(129, 140, 248, 0.6)', end: 'rgba(129, 140, 248, 0)' }, // indigo-400
    fearful: { color: '#a78bfa', start: 'rgba(167, 139, 250, 0.5)', end: 'rgba(167, 139, 250, 0)' }, // violet-400
    disgusted: { color: '#84cc16', start: 'rgba(132, 204, 22, 0.6)', end: 'rgba(132, 204, 22, 0)' }, // lime-500
};


const CameraSection: React.FC<CameraSectionProps> = ({ videoRef, emotion, emotionProfile, status, isMonitoring, onStart, onStop }) => {
  const currentEmotionStyle = emotionStyles[emotion] || emotionStyles.neutral;
  
  const sortedEmotions = Object.entries(emotionProfile)
    .filter(([, confidence]) => confidence > 0.01) // Filter out very low values
    .sort(([, a], [, b]) => b - a);
  
  return (
    <>
      <style>{`
        @keyframes pulse-emotion {
          0%, 100% { box-shadow: 0 0 5px 2px var(--emotion-color-start), inset 0 0 5px 2px var(--emotion-color-start); }
          50% { box-shadow: 0 0 15px 5px var(--emotion-color-end), inset 0 0 15px 5px var(--emotion-color-end); }
        }
        .animate-pulse-emotion {
          animation: pulse-emotion 3s infinite ease-in-out;
        }
      `}</style>
      <section className="bg-glass rounded-2xl p-4 sm:p-6 flex flex-col">
        <h2 className="font-orbitron text-xl md:text-2xl text-[#667eea] flex items-center gap-2 mb-4">
          <Icon name="camera" className="w-6 h-6" />
          Emotion Detection
        </h2>

        <div
          className={`relative w-full aspect-video bg-black/30 rounded-lg overflow-hidden mb-4 flex items-center justify-center transition-all duration-500 ${isMonitoring ? 'animate-pulse-emotion' : ''}`}
          style={{
            '--emotion-color-start': currentEmotionStyle.start,
            '--emotion-color-end': currentEmotionStyle.end,
          } as React.CSSProperties}
        >
          <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover ${!isMonitoring && 'hidden'}`}></video>
          {!isMonitoring && <div className="text-center text-white/60 p-4">Camera is off. Start monitoring to begin.</div>}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <Button onClick={onStart} disabled={isMonitoring || status === 'loading' || status === 'error'} pulse={!isMonitoring}>
            Start Monitoring
          </Button>
          <Button onClick={onStop} disabled={!isMonitoring} variant="secondary">
            Stop Monitoring
          </Button>
        </div>

        <div className="bg-white/10 rounded-lg p-3 sm:p-4 mb-4 flex flex-col gap-2">
            <div className="flex items-center gap-3">
                 <div 
                    className="w-3 h-3 rounded-full transition-colors duration-500"
                    style={{ 
                      backgroundColor: currentEmotionStyle.color,
                      boxShadow: `0 0 8px ${currentEmotionStyle.color}`
                    }}
                  ></div>
                  <span className="flex-1 capitalize">
                    Primary Emotion: <span className="font-bold transition-colors duration-500" style={{ color: currentEmotionStyle.color }}>{emotion}</span>
                  </span>
            </div>
            {isMonitoring && sortedEmotions.length > 0 && (
              <>
                <div className="border-t border-white/20 my-1"></div>
                <h3 className="text-sm text-white/70">Emotion Profile Analysis</h3>
                <div className="space-y-1.5">
                    {sortedEmotions.slice(0, 4).map(([emo, confidence]) => (
                        <div key={emo} className="flex items-center gap-2">
                            <span className="w-20 capitalize text-sm text-white/90">{emo}</span>
                            <div className="flex-1 bg-black/30 rounded-full h-2">
                                <div
                                    className="bg-gradient-to-r from-[#667eea] to-[#a78bfa] h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${(confidence as number) * 100}%` }}
                                ></div>
                            </div>
                            <span className="w-10 text-right text-xs font-mono text-white/70">{`${((confidence as number) * 100).toFixed(0)}%`}</span>
                        </div>
                    ))}
                </div>
              </>
            )}
        </div>


        <div className="bg-white/10 rounded-lg p-3 sm:p-4 flex justify-between items-center mt-auto">
          <span>System Status</span>
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${statusConfig[status].color}`}></div>
            <span>{statusConfig[status].text}</span>
          </div>
        </div>
      </section>
    </>
  );
};

export default CameraSection;