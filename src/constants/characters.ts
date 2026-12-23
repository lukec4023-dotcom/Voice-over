import {
  CharacterArchetype,
  CharacterEmotionPreset,
  EmotionIntensity,
  ScenePreset,
} from '../types';

export const CHARACTER_COLOR_STYLES: Record<
  string,
  { badge: string; border: string; text: string; bgSoft: string; dot: string }
> = {
  indigo: {
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    border: 'border-indigo-500/40',
    text: 'text-indigo-300',
    bgSoft: 'bg-indigo-950/30',
    dot: 'bg-indigo-400',
  },
  rose: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    border: 'border-rose-500/40',
    text: 'text-rose-300',
    bgSoft: 'bg-rose-950/30',
    dot: 'bg-rose-400',
  },
  amber: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    border: 'border-amber-500/40',
    text: 'text-amber-300',
    bgSoft: 'bg-amber-950/30',
    dot: 'bg-amber-400',
  },
  teal: {
    badge: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
    border: 'border-teal-500/40',
    text: 'text-teal-300',
    bgSoft: 'bg-teal-950/30',
    dot: 'bg-teal-400',
  },
  sky: {
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    border: 'border-sky-500/40',
    text: 'text-sky-300',
    bgSoft: 'bg-sky-950/30',
    dot: 'bg-sky-400',
  },
  violet: {
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    border: 'border-violet-500/40',
    text: 'text-violet-300',
    bgSoft: 'bg-violet-950/30',
    dot: 'bg-violet-400',
  },
  emerald: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    border: 'border-emerald-500/40',
    text: 'text-emerald-300',
    bgSoft: 'bg-emerald-950/30',
    dot: 'bg-emerald-400',
  },
  orange: {
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    border: 'border-orange-500/40',
    text: 'text-orange-300',
    bgSoft: 'bg-orange-950/30',
    dot: 'bg-orange-400',
  },
};

export const CHARACTER_ARCHETYPES: CharacterArchetype[] = [
  {
    id: 'male-warm',
    label: 'Warm Father / Lead Male',
    group: 'Male',
    defaultBaseVoice: 'Fenrir',
    personaPrompt:
      'Adult man in his late 30s with a warm, caring, grounded baritone voice, natural conversational rhythm, rich emotional warmth and clear diction',
    description: 'Caring father, dependable hero, or friendly host.',
    colorKey: 'indigo',
  },
  {
    id: 'male-deep',
    label: 'Deep Hero / Trailer Male',
    group: 'Male',
    defaultBaseVoice: 'Charon',
    personaPrompt:
      'Deep resonant adult male voice with rich chest tone, commanding cinematic presence, measured dramatic pacing, powerful vocal contrast',
    description: 'Action lead, warrior, or dramatic storyteller.',
    colorKey: 'sky',
  },
  {
    id: 'male-energetic',
    label: 'Young Man / Comic Sidekick',
    group: 'Male',
    defaultBaseVoice: 'Puck',
    personaPrompt:
      'Lively young man in his early 20s, expressive agile tone, animated pitch variation, quick reactions and bright engaging energy',
    description: 'Upbeat friend, vlogger, or animated comedy role.',
    colorKey: 'teal',
  },
  {
    id: 'female-warm',
    label: 'Warm Mother / Lead Female',
    group: 'Female',
    defaultBaseVoice: 'Kore',
    personaPrompt:
      'Adult woman in her mid 30s with a warm, affectionate, crystal-clear voice, natural maternal empathy, expressive gentle melodic flow',
    description: 'Loving mother, compassionate lead, or narrator.',
    colorKey: 'rose',
  },
  {
    id: 'female-bright',
    label: 'Bright Young Woman',
    group: 'Female',
    defaultBaseVoice: 'Zephyr',
    personaPrompt:
      'Energetic young woman in her early 20s, airy sparkling tone, crisp bright articulation, lively emotive inflections',
    description: 'Sister, adventurer, teacher, or cheerful protagonist.',
    colorKey: 'violet',
  },
  {
    id: 'female-dramatic',
    label: 'Bold / Dramatic Female',
    group: 'Female',
    defaultBaseVoice: 'Kore',
    personaPrompt:
      'Confident dramatic woman with poised resonant projection, sharp emotional intensity, fierce conviction and theatrical timing',
    description: 'Queen, detective, fierce rival, or emotional lead.',
    colorKey: 'orange',
  },
  {
    id: 'child-boy',
    label: 'Young Boy (Age 6–9)',
    group: 'Child',
    defaultBaseVoice: 'Puck',
    personaPrompt:
      'Young energetic 7-year-old boy, higher bright youthful pitch, innocent wide-eyed curiosity, playful bouncy rhythm, authentic childlike wonder and expressive reactions',
    description: 'Curious son, young adventurer, or animated kid.',
    colorKey: 'amber',
  },
  {
    id: 'child-girl',
    label: 'Young Girl (Age 6–9)',
    group: 'Child',
    defaultBaseVoice: 'Zephyr',
    personaPrompt:
      'Sweet lively 7-year-old girl, light high-pitched youthful child voice, innocent bright sparkle, bubbly animated cadence and expressive giggling energy',
    description: 'Playful daughter, young fairy-tale hero, or sister.',
    colorKey: 'emerald',
  },
  {
    id: 'elder-male',
    label: 'Wise Grandfather / Elder',
    group: 'Elder',
    defaultBaseVoice: 'Charon',
    personaPrompt:
      'Gentle wise elderly man in his 70s, slightly raspy weathered warm timbre, unhurried thoughtful cadence, nostalgic kindness and quiet humor',
    description: 'Grandpa, mentor, wizard, or village storyteller.',
    colorKey: 'sky',
  },
  {
    id: 'elder-female',
    label: 'Kind Grandmother',
    group: 'Elder',
    defaultBaseVoice: 'Kore',
    personaPrompt:
      'Affectionate grandmother in her 70s, soft tender matured voice, gentle tremulous warmth, cozy unhurried storytelling lilt',
    description: 'Grandma, wise healer, or hearthside narrator.',
    colorKey: 'rose',
  },
  {
    id: 'narrator',
    label: 'Cinematic Story Narrator',
    group: 'Narrator',
    defaultBaseVoice: 'Charon',
    personaPrompt:
      'Master film and audiobook narrator, crisp velvety clarity, captivating suspenseful phrasing, effortless emotional weight across scenes',
    description: 'Opening voice-over, transitions, and story hooks.',
    colorKey: 'indigo',
  },
  {
    id: 'villain',
    label: 'Dramatic Antagonist',
    group: 'Male',
    defaultBaseVoice: 'Fenrir',
    personaPrompt:
      'Cunning theatrical villain, low silky menacing undertone, crisp deliberate consonants, sly amused edge with sudden intense bursts',
    description: 'Rival, shadowy mastermind, or dark fairy-tale foe.',
    colorKey: 'orange',
  },
];

export const CHARACTER_EMOTIONS: CharacterEmotionPreset[] = [
  {
    id: 'neutral',
    label: 'Natural',
    direction: 'natural, clear, authentic everyday speaking tone with lifelike warmth',
  },
  {
    id: 'excited',
    label: 'Excited',
    direction: 'thrilled and bursting with excitement, upward energetic pitch, faster animated tempo, sparkling smile in the voice',
    suggestedTag: '<gasp>',
  },
  {
    id: 'joyful',
    label: 'Joyful',
    direction: 'beaming with pure happiness, warm smiling cadence, light buoyant melody, playful chuckling energy',
    suggestedTag: '<laugh>',
  },
  {
    id: 'amused',
    label: 'Playful / Teasing',
    direction: 'playful and amused with a sly grin, lighthearted teasing inflection, mischievous rhythmic bounce',
    suggestedTag: '<chuckle>',
  },
  {
    id: 'sad',
    label: 'Sad / Hurt',
    direction: 'heartbroken and sorrowful, softer lowered pitch, trembling vulnerable breath, slow heavy emotional pauses',
    suggestedTag: '<sigh>',
  },
  {
    id: 'crying',
    label: 'Tearful / Crying',
    direction: 'choked up and deeply emotional on the verge of tears, fragile cracking voice, sniffled shaky breaths',
    suggestedTag: '<sob>',
  },
  {
    id: 'angry',
    label: 'Angry / Fierce',
    direction: 'heated anger and fierce frustration, sharp clipped consonants, tight intense projection, forceful stressed syllables',
    suggestedTag: '<grr>',
  },
  {
    id: 'scared',
    label: 'Scared / Nervous',
    direction: 'frightened and anxious, trembling breathy voice, hesitant rushed delivery, tense hushed apprehension',
    suggestedTag: '<heavy breath>',
  },
  {
    id: 'whisper',
    label: 'Secret Whisper',
    direction: 'intimate hushed close-mic whisper, sneaky conspiratorial secrecy, soft breathy urgency',
    suggestedTag: '<whispers>',
  },
  {
    id: 'surprised',
    label: 'Shocked / Awe',
    direction: 'completely stunned in disbelief and wonder, wide-eyed high sharp pitch rise, sudden breathless pause',
    suggestedTag: '<gasp>',
  },
  {
    id: 'loving',
    label: 'Tender / Comforting',
    direction: 'deeply loving, reassuring, and gentle, soft soothing warmth, tender unhurried phrasing',
    suggestedTag: '<exhales>',
  },
  {
    id: 'determined',
    label: 'Brave / Heroic',
    direction: 'determined, courageous, and resolute, steady forward momentum, strong clear confident conviction',
    suggestedTag: '<breath>',
  },
  {
    id: 'sleepy',
    label: 'Sleepy / Tired',
    direction: 'drowsy and pleasantly exhausted, slow languid cadence, soft drooping pitch, cozy sighing release',
    suggestedTag: '<yawn>',
  },
  {
    id: 'panicked',
    label: 'Urgent / Panicked',
    direction: 'urgent breathless panic, fast clipped pacing, elevated tense pitch, alarmed adrenaline energy',
    suggestedTag: '<pant>',
  },
];

export const INTENSITY_OPTIONS: {
  id: EmotionIntensity;
  label: string;
  direction: string;
}[] = [
  {
    id: 'subtle',
    label: 'Subtle',
    direction: 'Restrained, grounded, realistic movie-dialogue nuance.',
  },
  {
    id: 'expressive',
    label: 'Expressive',
    direction: 'Rich, vivid emotional acting with clear pitch, rhythm, and breath dynamics.',
  },
  {
    id: 'theatrical',
    label: 'Full Drama',
    direction: 'Bold, highly expressive theatrical voice acting with unmistakable emotional peaks, dramatic pauses, and vivid vocal bursts.',
  },
];

export const BASE_VOICE_OPTIONS: {
  id: 'Charon' | 'Fenrir' | 'Kore' | 'Zephyr' | 'Puck';
  label: string;
  tone: string;
}[] = [
  { id: 'Puck', label: 'Puck', tone: 'Youthful / Agile' },
  { id: 'Zephyr', label: 'Zephyr', tone: 'Light / Bright' },
  { id: 'Kore', label: 'Kore', tone: 'Warm / Female' },
  { id: 'Fenrir', label: 'Fenrir', tone: 'Rich / Male' },
  { id: 'Charon', label: 'Charon', tone: 'Deep / Resonant' },
];

export const QUICK_EXPRESSION_TAGS = [
  { tag: '<gasp>', label: 'Gasp' },
  { tag: '<laugh>', label: 'Laugh' },
  { tag: '<giggle>', label: 'Giggle' },
  { tag: '<chuckle>', label: 'Chuckle' },
  { tag: '<whispers>', label: 'Whisper' },
  { tag: '<sigh>', label: 'Sigh' },
  { tag: '<sob>', label: 'Sob' },
  { tag: '<cry>', label: 'Cry' },
  { tag: '<cheer>', label: 'Cheer' },
  { tag: '<yawn>', label: 'Yawn' },
  { tag: '<pant>', label: 'Pant' },
  { tag: '<short pause>', label: 'Short Pause' },
  { tag: '<long pause>', label: 'Long Pause' },
];

export const SCENE_PRESETS: ScenePreset[] = [
  {
    id: 'treehouse-discovery',
    title: 'The Hidden Lantern (Family Adventure)',
    summary: 'Dad, Mom, an excited young boy, and a curious young girl discover a secret map in the attic.',
    characters: [
      {
        id: 'char-dad',
        name: 'Dad',
        archetypeId: 'male-warm',
        group: 'Male',
        baseVoice: 'Fenrir',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'male-warm')!.personaPrompt,
        colorKey: 'indigo',
        defaultEmotionId: 'amused',
      },
      {
        id: 'char-mom',
        name: 'Mom',
        archetypeId: 'female-warm',
        group: 'Female',
        baseVoice: 'Kore',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'female-warm')!.personaPrompt,
        colorKey: 'rose',
        defaultEmotionId: 'loving',
      },
      {
        id: 'char-leo',
        name: 'Leo (Boy, 7)',
        archetypeId: 'child-boy',
        group: 'Child',
        baseVoice: 'Puck',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'child-boy')!.personaPrompt,
        colorKey: 'amber',
        defaultEmotionId: 'excited',
      },
      {
        id: 'char-maya',
        name: 'Maya (Girl, 6)',
        archetypeId: 'child-girl',
        group: 'Child',
        baseVoice: 'Zephyr',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'child-girl')!.personaPrompt,
        colorKey: 'emerald',
        defaultEmotionId: 'surprised',
      },
    ],
    lines: [
      {
        id: 'line-1',
        characterId: 'char-leo',
        text: '<gasp> Dad! Dad, come look behind this dusty trunk! <cheer> I think it’s a real treasure map!',
        emotionId: 'excited',
        intensity: 'theatrical',
        pauseAfterMs: 350,
      },
      {
        id: 'line-2',
        characterId: 'char-maya',
        text: '<whispers> Shhh, Leo! You’ll wake up the floorboards! </whispers> <giggle> Wait—let me see the shiny compass!',
        emotionId: 'whisper',
        intensity: 'expressive',
        pauseAfterMs: 400,
      },
      {
        id: 'line-3',
        characterId: 'char-dad',
        text: '<chuckle> Easy there, explorers. That box hasn’t been opened since your grandpa was your age. <short pause> Let me blow off the dust.',
        emotionId: 'amused',
        intensity: 'expressive',
        pauseAfterMs: 450,
      },
      {
        id: 'line-4',
        characterId: 'char-mom',
        text: '<sigh> Oh my heart... <short pause> he drew that map for the old willow tree in the backyard. <laugh> I guess tonight’s bedtime just turned into an adventure.',
        emotionId: 'loving',
        intensity: 'expressive',
        pauseAfterMs: 300,
      },
      {
        id: 'line-5',
        characterId: 'char-leo',
        text: 'Whoa... really? <pant> Grab the flashlights, Maya! Last one downstairs feeds the dragon!',
        emotionId: 'joyful',
        intensity: 'theatrical',
        pauseAfterMs: 300,
      },
    ],
  },
  {
    id: 'stormy-castle',
    title: 'Before the Storm (Dramatic Short Film)',
    summary: 'A narrator, a brave mother, a scared child, and a fierce rival clash in a tense cinematic moment.',
    characters: [
      {
        id: 'char-narr',
        name: 'Narrator',
        archetypeId: 'narrator',
        group: 'Narrator',
        baseVoice: 'Charon',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'narrator')!.personaPrompt,
        colorKey: 'sky',
        defaultEmotionId: 'determined',
      },
      {
        id: 'char-elena',
        name: 'Elena',
        archetypeId: 'female-dramatic',
        group: 'Female',
        baseVoice: 'Kore',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'female-dramatic')!.personaPrompt,
        colorKey: 'rose',
        defaultEmotionId: 'determined',
      },
      {
        id: 'char-nina',
        name: 'Nina (Child)',
        archetypeId: 'child-girl',
        group: 'Child',
        baseVoice: 'Zephyr',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'child-girl')!.personaPrompt,
        colorKey: 'emerald',
        defaultEmotionId: 'scared',
      },
      {
        id: 'char-victor',
        name: 'Victor',
        archetypeId: 'villain',
        group: 'Male',
        baseVoice: 'Fenrir',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'villain')!.personaPrompt,
        colorKey: 'orange',
        defaultEmotionId: 'amused',
      },
    ],
    lines: [
      {
        id: 'sline-1',
        characterId: 'char-narr',
        text: '<heavy breath> Thunder rolled across the harbor. <long pause> The gate was locked, and only one key remained.',
        emotionId: 'determined',
        intensity: 'theatrical',
        pauseAfterMs: 650,
      },
      {
        id: 'sline-2',
        characterId: 'char-nina',
        text: '<whispers> Mama... did you hear that? </whispers> <sob> I don’t want to stay in the dark.',
        emotionId: 'scared',
        intensity: 'theatrical',
        pauseAfterMs: 350,
      },
      {
        id: 'sline-3',
        characterId: 'char-elena',
        text: '<exhales> Look at me, sweetheart. Hold my coat tight. <short pause> Nobody touches you tonight.',
        emotionId: 'loving',
        intensity: 'expressive',
        pauseAfterMs: 500,
      },
      {
        id: 'sline-4',
        characterId: 'char-victor',
        text: '<chuckle> How terribly sweet. <short pause> Now hand over the brass key, Elena... before this storm gets much louder.',
        emotionId: 'amused',
        intensity: 'theatrical',
        pauseAfterMs: 400,
      },
    ],
  },
  {
    id: 'grandpa-bedtime',
    title: 'Grandpa’s Firefly Story (Heartwarming)',
    summary: 'A wise grandfather shares a gentle memory with his sleepy grandson.',
    characters: [
      {
        id: 'char-gp',
        name: 'Grandpa',
        archetypeId: 'elder-male',
        group: 'Elder',
        baseVoice: 'Charon',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'elder-male')!.personaPrompt,
        colorKey: 'sky',
        defaultEmotionId: 'loving',
      },
      {
        id: 'char-sam',
        name: 'Sam (Boy, 6)',
        archetypeId: 'child-boy',
        group: 'Child',
        baseVoice: 'Puck',
        personaPrompt: CHARACTER_ARCHETYPES.find((a) => a.id === 'child-boy')!.personaPrompt,
        colorKey: 'amber',
        defaultEmotionId: 'sleepy',
      },
    ],
    lines: [
      {
        id: 'gline-1',
        characterId: 'char-sam',
        text: '<yawn> Grandpa... do fireflies really carry tiny wishes inside their wings?',
        emotionId: 'sleepy',
        intensity: 'expressive',
        pauseAfterMs: 500,
      },
      {
        id: 'gline-2',
        characterId: 'char-gp',
        text: '<chuckle> Oh, they surely do, little buddy. <short pause> Every bright blink is a happy memory someone refused to forget.',
        emotionId: 'loving',
        intensity: 'expressive',
        pauseAfterMs: 600,
      },
      {
        id: 'gline-3',
        characterId: 'char-sam',
        text: '<sigh> Then I hope the biggest one stays right outside my window tonight. <whispers> Goodnight, Grandpa. </whispers>',
        emotionId: 'loving',
        intensity: 'expressive',
        pauseAfterMs: 400,
      },
    ],
  },
];
