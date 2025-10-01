export interface Message {
  text: string;
  sender: 'user' | 'maitri';
}

export type Emotion = 'happy' | 'sad' | 'angry' | 'neutral' | 'surprised' | 'fearful' | 'disgusted';

export type EmotionProfile = Partial<Record<Emotion, number>>;

export type SystemStatus = 'active' | 'inactive' | 'error' | 'loading';

export type GeminiResponse = {
  responseText: string;
};