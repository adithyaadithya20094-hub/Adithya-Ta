
import React from 'react';
import Header from './components/Header';
import StarryBackground from './components/StarryBackground';
import CameraSection from './components/CameraSection';
import ChatSection from './components/ChatSection';
import Footer from './components/Footer';
import { useMaitri } from './hooks/useMaitri';

const App: React.FC = () => {
  const {
    videoRef,
    emotion,
    emotionProfile,
    status,
    isMonitoring,
    messages,
    isListening,
    isSpeaking,
    isLoading,
    handleStartMonitoring,
    handleStopMonitoring,
    handleToggleMic,
    userInput,
    setUserInput,
    handleSendMessage,
  } = useMaitri();

  return (
    <div className="bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] text-[#e0e0ff] min-h-screen overflow-hidden relative">
      <StarryBackground />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
          <CameraSection
            videoRef={videoRef}
            emotion={emotion}
            emotionProfile={emotionProfile}
            status={status}
            isMonitoring={isMonitoring}
            onStart={handleStartMonitoring}
            onStop={handleStopMonitoring}
          />
          <ChatSection
            messages={messages}
            isListening={isListening}
            isSpeaking={isSpeaking}
            isLoading={isLoading}
            userInput={userInput}
            setUserInput={setUserInput}
            onSendMessage={handleSendMessage}
            onToggleMic={handleToggleMic}
            isMonitoring={isMonitoring}
          />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default App;