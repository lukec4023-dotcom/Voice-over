export type EmotionCategory =
  | 'all'
  | 'sleep-asmr'
  | 'breathing-pauses'
  | 'laughter-chuckles'
  | 'vocal-bursts';

export interface EmotionTag {
  tag: string;
  name: string;
  category: EmotionCategory;
  description: string;
  emoji: string;
  example: string;
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Female' | 'Male' | 'Neutral';
  character: string;
  description: string;
  idealFor: string;
}

export type VoiceOverCategory = 'sleep' | 'narration' | 'commercial' | 'audiobook' | 'meditation';

export interface VoiceOverPreset {
  id: string;
  title: string;
  category: VoiceOverCategory;
  description: string;
  voice: string;
  style: string;
  text: string;
  tagsUsed: string[];
}

export interface AmbientSoundTrack {
  id: string;
  name: string;
  iconName: string;
  description: string;
  volume: number; // 0 to 1
  isPlaying: boolean;
  color: string;
}

export interface GenerationResult {
  audioBase64: string;
  mimeType: string;
  sampleRate: number;
  voice: string;
  audioUrl: string;
}

export interface SavedVoiceItem {
  id: string;
  title: string;
  voice: string;
  style: string;
  scriptText: string;
  audioBase64: string;
  audioUrl?: string;
  duration?: number;
  createdAt: number;
  isFavorite?: boolean;
}

export interface CustomVoiceProfile {
  id: string;
  name: string;
  baseVoice: string;
  stylePrompt: string;
  createdAt: number;
}

export type CharacterArchetypeId =
  | 'male-warm'
  | 'male-deep'
  | 'male-energetic'
  | 'female-warm'
  | 'female-bright'
  | 'female-dramatic'
  | 'child-boy'
  | 'child-girl'
  | 'elder-male'
  | 'elder-female'
  | 'narrator'
  | 'villain';

export type CharacterGroup = 'Male' | 'Female' | 'Child' | 'Elder' | 'Narrator';

export type EmotionIntensity = 'subtle' | 'expressive' | 'theatrical';

export interface CharacterEmotionPreset {
  id: string;
  label: string;
  direction: string;
  suggestedTag?: string;
}

export interface CharacterArchetype {
  id: CharacterArchetypeId;
  label: string;
  group: CharacterGroup;
  defaultBaseVoice: 'Charon' | 'Fenrir' | 'Kore' | 'Zephyr' | 'Puck';
  personaPrompt: string;
  description: string;
  colorKey: string;
}

export interface CastCharacter {
  id: string;
  name: string;
  archetypeId: CharacterArchetypeId;
  group: CharacterGroup;
  baseVoice: 'Charon' | 'Fenrir' | 'Kore' | 'Zephyr' | 'Puck';
  personaPrompt: string;
  colorKey: string;
  defaultEmotionId: string;
}

export interface DialogueLine {
  id: string;
  characterId: string;
  text: string;
  emotionId: string;
  intensity: EmotionIntensity;
  pauseAfterMs: number;
  customDirection?: string;
  audioBase64?: string;
  audioUrl?: string;
  durationSec?: number;
}

export interface ScenePreset {
  id: string;
  title: string;
  summary: string;
  characters: CastCharacter[];
  lines: Omit<DialogueLine, 'audioBase64' | 'audioUrl' | 'durationSec'>[];
}
