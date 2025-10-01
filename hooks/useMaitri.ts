

import { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Emotion, SystemStatus, EmotionProfile } from '../types';
import { INITIAL_MESSAGE } from '../constants';
import { generateResponse } from '../services/geminiService';

declare const faceapi: any;

// Check for Web Speech API
const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const synth = window.speechSynthesis;

const PROACTIVE_PHRASES = [
    "Just checking in, how are you feeling?",
    "Is there anything else on your mind?",
    "Remember to take a deep breath. I'm here if you need to talk.",
    "Is there anything I can help you with?",
];
const EXPRESSION_BUFFER_SIZE = 10; // Approx 7 seconds worth of samples (10 * 700ms)
const MIN_EXPRESSION_SAMPLES = 7; // Minimum samples needed for a stable average
const EMOTION_CONFIDENCE_THRESHOLD = 0.5; // Lowered from 0.6 for more sensitivity
const STABILITY_BUFFER_SIZE = 3; // Emotion must be stable for this many cycles (~2.1s)


const triggerHapticFeedback = (pattern: VibratePattern = 50) => {
    if ('vibrate' in navigator) {
        try {
            navigator.vibrate(pattern);
        } catch (e) {
            console.warn("Haptic feedback failed.", e);
        }
    }
};

export const useMaitri = () => {
    const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
    const [emotion, setEmotion] = useState<Emotion>('neutral');
    const [emotionProfile, setEmotionProfile] = useState<EmotionProfile>({ neutral: 1 });
    const [status, setStatus] = useState<SystemStatus>('inactive');
    const [isMonitoring, setIsMonitoring] = useState<boolean>(false);
    const [isListening, setIsListening] = useState<boolean>(false);
    const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [userInput, setUserInput] = useState<string>('');
    
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const recognitionRef = useRef<any | null>(null);
    const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
    // FIX: Changed type from `number` to `ReturnType<typeof setInterval>` to support both browser and Node.js timer types.
    const detectionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isFaceApiReady = useRef(false);

    const expressionBufferRef = useRef<Record<string, number>[]>([]);
    const winningEmotionHistoryRef = useRef<Emotion[]>([]);
    // FIX: Changed type from `number` to `ReturnType<typeof setTimeout>` to support both browser and Node.js timer types.
    const silenceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const isMonitoringRef = useRef(isMonitoring);
    const isSpeakingRef = useRef(isSpeaking);
    const messagesRef = useRef(messages);
    const emotionRef = useRef(emotion);
    const emotionProfileRef = useRef(emotionProfile);

    useEffect(() => { isMonitoringRef.current = isMonitoring; }, [isMonitoring]);
    useEffect(() => { isSpeakingRef.current = isSpeaking; }, [isSpeaking]);
    useEffect(() => { messagesRef.current = messages; }, [messages]);
    useEffect(() => { emotionRef.current = emotion; }, [emotion]);
    useEffect(() => { emotionProfileRef.current = emotionProfile; }, [emotionProfile]);

    useEffect(() => {
        const loadModels = async () => {
            const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
            setStatus('loading');
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
                ]);
                isFaceApiReady.current = true;
                setStatus('inactive');
                console.log("Face-api.js models loaded successfully.");
            } catch (error) {
                console.error("Failed to load face-api.js models:", error);
                setStatus('error');
            }
        };
        loadModels();
    }, []);

    const clearSilenceTimer = useCallback(() => {
        if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current);
            silenceTimeoutRef.current = null;
        }
    }, []);

    const startContinuousListening = useCallback(() => {
        if (recognitionRef.current && isMonitoringRef.current && !isSpeakingRef.current) {
            try {
                recognitionRef.current.start();
            } catch (e) {
                if ((e as DOMException).name !== 'InvalidStateError') { // Ignore errors if it's already started
                    console.error("Could not start recognition", e);
                }
            }
        }
    }, []);

    const stopContinuousListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    }, []);

    const speakRef = useRef<(text: string) => void>(() => {});

    const proactivelyEngage = useCallback(() => {
        if (!isMonitoringRef.current || isSpeakingRef.current) return;
        const randomPhrase = PROACTIVE_PHRASES[Math.floor(Math.random() * PROACTIVE_PHRASES.length)];
        const proactiveMessage: Message = { text: randomPhrase, sender: 'maitri' };
        setMessages(prev => [...prev, proactiveMessage]);
        speakRef.current(randomPhrase);
    }, []);

    const resetSilenceTimer = useCallback(() => {
        clearSilenceTimer();
        if (isMonitoringRef.current) {
            // FIX: Using global setTimeout instead of window.setTimeout to avoid type conflict between browser (number) and Node (Timeout).
            silenceTimeoutRef.current = setTimeout(proactivelyEngage, 20000); // 20s
        }
    }, [proactivelyEngage, clearSilenceTimer]);

    const speak = useCallback((text: string) => {
        if (isSpeakingRef.current && synth.speaking) {
            synth.cancel();
        }

        setIsSpeaking(true);
        stopContinuousListening();
        clearSilenceTimer();

        const utterance = new SpeechSynthesisUtterance(text);
        const femaleVoice = voicesRef.current.find(v => v.name.toLowerCase().includes('female') && v.lang.startsWith('en')) || voicesRef.current.find(v => v.lang.startsWith('en'));
        if (femaleVoice) utterance.voice = femaleVoice;
        utterance.rate = 0.9;
        utterance.pitch = 1.1;

        utterance.onend = () => {
            setIsSpeaking(false);
            startContinuousListening();
            resetSilenceTimer();
        };
        utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
            if (e.error !== 'interrupted') console.error('Speech synthesis error:', e.error);
            setIsSpeaking(false);
            startContinuousListening();
            resetSilenceTimer();
        };

        synth.speak(utterance);
    }, [startContinuousListening, stopContinuousListening, resetSilenceTimer, clearSilenceTimer]);

    useEffect(() => {
        speakRef.current = speak;
    }, [speak]);

    const processUserMessage = useCallback(async (text: string) => {
        if (!text) return;
        
        const newUserMessage: Message = { text, sender: 'user' };
        setMessages(prevMessages => [...prevMessages, newUserMessage]);
        setIsLoading(true);

        const currentMessages = [...messagesRef.current, newUserMessage];
        const currentEmotionProfile = emotionProfileRef.current;
        
        const responseText = await generateResponse(currentMessages, currentEmotionProfile, text);
        
        const newMaitriMessage: Message = { text: responseText, sender: 'maitri' };
        setMessages(prev => [...prev, newMaitriMessage]);
        setIsLoading(false);
        speak(responseText);
        triggerHapticFeedback(100);

    }, [speak]);
    
    const processUserMessageRef = useRef(processUserMessage);
    useEffect(() => {
        processUserMessageRef.current = processUserMessage;
    }, [processUserMessage]);

    const setupRecognition = useCallback(() => {
        if (!SpeechRecognitionAPI) {
            console.error("Speech Recognition not supported.");
            return;
        }
        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsListening(true);
            clearSilenceTimer();
        };
        
        recognition.onend = () => {
            setIsListening(false);
            if (isMonitoringRef.current && !isSpeakingRef.current) {
                 setTimeout(() => startContinuousListening(), 100);
            }
        };
        
        recognition.onerror = (event: any) => {
            if (event.error === 'no-speech' || event.error === 'audio-capture' || event.error === 'not-allowed') return;
            console.error('Speech recognition error:', event.error);
        };

        recognition.onresult = (event: any) => {
             if (isSpeakingRef.current) return;
            const finalTranscript = event.results[event.results.length - 1][0].transcript;
            const trimmedTranscript = finalTranscript.trim();
            if (trimmedTranscript) {
                processUserMessageRef.current(trimmedTranscript);
            }
        };
        
        recognitionRef.current = recognition;
    }, [startContinuousListening, clearSilenceTimer]);

    const handleStartMonitoring = useCallback(async () => {
        triggerHapticFeedback([100, 50, 100]);
        setStatus('loading');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user' },
                audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            });
            mediaStreamRef.current = stream;
            if (videoRef.current) videoRef.current.srcObject = stream;
            
            setIsMonitoring(true);
            setStatus('active');
            setupRecognition();
            startContinuousListening();
            
            detectionIntervalRef.current = setInterval(async () => {
                if (videoRef.current && !videoRef.current.paused && isFaceApiReady.current) {
                    const detections = await faceapi.detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();
                    if (detections && detections.expressions) {
                        const expressions = detections.expressions;
                        expressionBufferRef.current.push(expressions);

                        if (expressionBufferRef.current.length > EXPRESSION_BUFFER_SIZE) {
                            expressionBufferRef.current.shift();
                        }

                        if (expressionBufferRef.current.length >= MIN_EXPRESSION_SAMPLES) {
                            const bufferSize = expressionBufferRef.current.length;
                            const avgExpressions: EmotionProfile = expressionBufferRef.current.reduce((acc, current) => {
                                for (const emotion in current) {
                                    acc[emotion as Emotion] = (acc[emotion as Emotion] || 0) + current[emotion];
                                }
                                return acc;
                            }, {} as EmotionProfile);

                            for (const emotion in avgExpressions) {
                                avgExpressions[emotion as Emotion]! /= bufferSize;
                            }
                            
                            setEmotionProfile(avgExpressions);

                            let potentialPrimaryEmotion: Emotion = 'neutral';
                            let maxConfidence = 0;

                            for (const emo in avgExpressions) {
                                const emotion = emo as Emotion;
                                if (avgExpressions[emotion]! > maxConfidence) {
                                    maxConfidence = avgExpressions[emotion]!;
                                    potentialPrimaryEmotion = emotion;
                                }
                            }

                            if (potentialPrimaryEmotion !== 'neutral' && maxConfidence < EMOTION_CONFIDENCE_THRESHOLD) {
                                potentialPrimaryEmotion = 'neutral';
                            }
                            
                            const history = winningEmotionHistoryRef.current;
                            history.push(potentialPrimaryEmotion);
                            if (history.length > STABILITY_BUFFER_SIZE) {
                                history.shift();
                            }

                            const isStable = history.length === STABILITY_BUFFER_SIZE && history.every(e => e === potentialPrimaryEmotion);
                            const validEmotions: Emotion[] = ['happy', 'sad', 'angry', 'neutral', 'surprised', 'fearful', 'disgusted'];

                            if (isStable && validEmotions.includes(potentialPrimaryEmotion)) {
                               setEmotion(potentialPrimaryEmotion);
                            }
                        }
                    }
                }
            }, 700);

            const initialGreeting = "Monitoring started. I'm here to support you. How are things going?";
            const initialMessage: Message = { sender: 'maitri', text: initialGreeting };
            setMessages(prev => [...prev, initialMessage]);
            speak(initialGreeting);

        } catch (err) {
            console.error("Error accessing media devices.", err);
            setStatus('error');
        }
    }, [setupRecognition, startContinuousListening, speak]);

    const handleStopMonitoring = useCallback(() => {
        triggerHapticFeedback([100, 50, 100]);
        if (detectionIntervalRef.current) {
            clearInterval(detectionIntervalRef.current);
            detectionIntervalRef.current = null;
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
        }
        if(synth.speaking) synth.cancel();
        
        setIsMonitoring(false);
        clearSilenceTimer();
        stopContinuousListening();
        recognitionRef.current = null;
        expressionBufferRef.current = [];
        winningEmotionHistoryRef.current = [];
        
        setStatus('inactive');
        if (videoRef.current) videoRef.current.srcObject = null;
        setMessages(prev => [...prev, { text: "Monitoring stopped. I'm still here if you need me.", sender: 'maitri' }]);
    }, [stopContinuousListening, clearSilenceTimer]);

    const handleToggleMic = useCallback(() => {
        if (!isMonitoring || isSpeaking) return;
        triggerHapticFeedback();
        if (isListening) {
            stopContinuousListening();
        } else {
            startContinuousListening();
        }
    }, [isListening, isMonitoring, isSpeaking, startContinuousListening, stopContinuousListening]);

    const handleSendMessage = useCallback(() => {
        if (userInput.trim()) {
            processUserMessage(userInput.trim());
            setUserInput('');
        }
    }, [userInput, processUserMessage]);
    
    useEffect(() => {
        const loadVoices = () => { voicesRef.current = synth.getVoices(); };
        loadVoices();
        synth.onvoiceschanged = loadVoices;

        return () => {
            synth.onvoiceschanged = null;
            if (mediaStreamRef.current) {
                mediaStreamRef.current.getTracks().forEach(track => track.stop());
            }
            if (detectionIntervalRef.current) {
                clearInterval(detectionIntervalRef.current);
            }
            if (synth.speaking) synth.cancel();
            clearSilenceTimer();
        };
    }, [clearSilenceTimer]);

    return {
        videoRef,
        emotion,
        emotionProfile,
        status,
        isMonitoring,
        messages,
        isListening,
        isSpeaking,
        isLoading,
        userInput,
        setUserInput,
        handleStartMonitoring,
        handleStopMonitoring,
        handleToggleMic,
        handleSendMessage,
    };
};
