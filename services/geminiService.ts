import { GoogleGenAI, Type, Content } from "@google/genai";
import { Message, Emotion, EmotionProfile } from '../types';
import { WORKOUT_KEYWORDS, GEMINI_SYSTEM_INSTRUCTION } from '../constants';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const formatHistory = (history: Message[]): Content[] => {
    return history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
    }));
};

const isWorkoutRequest = (message: string): boolean => {
    const lowerCaseMessage = message.toLowerCase();
    return WORKOUT_KEYWORDS.some(keyword => lowerCaseMessage.includes(keyword));
};

const interpretEmotionProfile = (profile: EmotionProfile): string => {
    if (!profile || Object.keys(profile).length === 0) {
        return 'a neutral emotional state';
    }

    const sortedEmotions = Object.entries(profile)
        .sort(([, a], [, b]) => b - a);

    const primary = sortedEmotions[0];
    if (!primary) return 'a neutral emotional state';
    
    const [primaryEmotion, primaryConfidence] = primary;

    if (primaryConfidence < 0.4) {
        return 'a neutral or unclear emotional state';
    }

    let description = `primarily feeling ${primaryEmotion}`;

    if (sortedEmotions.length > 1) {
        const secondary = sortedEmotions[1];
        const [secondaryEmotion, secondaryConfidence] = secondary;
        
        if (secondaryConfidence > primaryConfidence / 3 && secondaryConfidence > 0.15) {
            description += `, with a hint of ${secondaryEmotion}`;
        }
    }

    return description;
};

// FIX: Refactored to use system instructions for context instead of rewriting user prompts.
export const generateResponse = async (
    history: Message[],
    emotionProfile: EmotionProfile,
    userMessage: string,
): Promise<string> => {
    try {
        const emotionDescription = interpretEmotionProfile(emotionProfile);

        let dynamicInstruction = `The user's current emotional state is detected as: ${emotionDescription}. Tailor your response to this.`;

        if (isWorkoutRequest(userMessage)) {
            dynamicInstruction += ` The user is asking for a workout. Provide 3-4 simple and effective exercise ideas suitable for an astronaut in a microgravity environment, explained briefly. The tone of the response should be encouraging.`;
        }
        
        const systemInstruction = `${GEMINI_SYSTEM_INSTRUCTION}\n\n${dynamicInstruction}`;

        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: formatHistory(history),
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        responseText: {
                            type: Type.STRING,
                            description: "Your conversational response to the user."
                        }
                    },
                    required: ["responseText"]
                }
            }
        });
        
        const jsonResponse = JSON.parse(result.text.trim());

        if (jsonResponse.responseText) {
             return jsonResponse.responseText;
        }

        console.error("Gemini response did not match schema:", jsonResponse);
        return "I'm having a little trouble processing that. Could you say it again?";

    } catch (error) {
        console.error("Error generating response from Gemini API:", error);
        return "I'm sorry, I'm having trouble connecting to my systems right now. Please try again in a moment.";
    }
};