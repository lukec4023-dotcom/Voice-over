import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '15mb' }));

const port = process.env.PORT || 3000;

// Gemini client initialization with mandatory telemetry User-Agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for Gemini 3.8 TTS & audio interactions
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

/**
 * Ensures audio buffer has a standard 44-byte RIFF WAV header.
 * Gemini TTS returns raw 16-bit linear PCM (usually 24kHz mono).
 * Prepending the RIFF header allows standard HTML5 Audio, Web Audio,
 * seamless audio looping, and instant downloading without decoding friction.
 */
function ensureWav(base64Data: string, sampleRate = 24000): { base64: string; mimeType: string } {
  const buffer = Buffer.from(base64Data, 'base64');
  // Check if buffer is already a valid WAV (starts with 'RIFF')
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF') {
    return { base64: base64Data, mimeType: 'audio/wav' };
  }

  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  // RIFF Chunk
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + buffer.length, 4);
  header.write('WAVE', 8);

  // fmt subchunk
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size
  header.writeUInt16LE(1, 20);  // AudioFormat: 1 = PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);

  // data subchunk
  header.write('data', 36);
  header.writeUInt32LE(buffer.length, 40);

  const fullWav = Buffer.concat([header, buffer]);
  return {
    base64: fullWav.toString('base64'),
    mimeType: 'audio/wav',
  };
}

// Generate Voice Over / ASMR TTS
app.post('/api/tts/generate', async (req, res) => {
  try {
    const {
      text,
      voice = 'Charon',
      style = 'Deep, low-pitched gentle whisper, very slow and unhurried pacing, soft breathy close-mic ASMR whispers, warm velvety baritone, hypnotic bedtime cadence, profoundly calming and deeply relaxing',
    } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Text prompt cannot be empty.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.',
      });
    }

    // Call Gemini 3.8 Flash TTS
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.trim(),
              speechMetadata: {
                style: style || 'Clear, natural, professional voice-over',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const candidate = response.candidates?.[0]?.content?.parts?.[0];
    const rawAudioBase64 = candidate?.inlineData?.data;

    if (!rawAudioBase64) {
      const fallbackText = response.text || '';
      return res.status(500).json({
        error: 'No audio stream returned from Gemini TTS.',
        details: fallbackText,
      });
    }

    const { base64: audioBase64, mimeType } = ensureWav(rawAudioBase64, 24000);

    return res.json({
      audioBase64,
      mimeType,
      sampleRate: 24000,
      voice,
    });
  } catch (err: any) {
    console.error('Error in /api/tts/generate:', err);
    return res.status(500).json({
      error: err?.message || 'An error occurred while generating audio with Gemini TTS.',
    });
  }
});

// AI Scriptwriting Assistant
app.post('/api/tts/compose', async (req, res) => {
  try {
    const {
      topic = 'Sleep ASMR Bedtime Journey',
      category = 'sleep',
      voiceStyle = 'ASMR Whisper',
      desiredTags = [],
    } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const prompt = `You are a master Voice Over scriptwriter, audio director, and ASMR creator.
Create an expressive, high-impact script for: "${topic}".
Category: ${category}
Desired Delivery Style: ${voiceStyle}
Script Length: 120 - 180 words.

Allowed Emotion & Burst Tags to weave in naturally:
<argh> <breath> <cackle> <cheer> <chuckle> <chuckles> <cough> <cry> <exhales> <gasp> <giggle> <groan> <growl> <grr> <grunt> <heavy breath> <hiss> <laugh> <laughter> <long pause> <moan> <pant> <pff> <phew> <scream> <short pause> <shout> <shriek> <sigh> <sighs> <sneeze> <yawn> <whispers> <whispering> <whimper> <tsk> <throat-clearing> <sob> <snicker> <snort>

Requirements:
1. Embed 4 to 8 relevant emotion / burst tags naturally into the text where pauses, breaths, yawns, whispers, or chuckles would elevate the realism.
2. For sleep/ASMR scripts, emphasize soothing tags like <whispering>, <breath>, <short pause>, <yawn>, <sighs>, <long pause>.
3. For commercial/dramatic voice-over, use appropriate energetic, comedic, or cinematic pauses and reactions.
4. Do not include markdown codeblocks, asterisks (*whispers*), speaker labels (Narrator:), or commentary. Return ONLY the raw script text with the bracketed tags.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    const scriptText = response.text?.trim() || '';
    return res.json({ script: scriptText });
  } catch (err: any) {
    console.error('Error in /api/tts/compose:', err);
    return res.status(500).json({
      error: err?.message || 'Failed to compose script.',
    });
  }
});

// Parse RIFF/WAV chunks safely to extract raw PCM and audio format metadata
function extractPcmFromWav(wavBuffer: Buffer): {
  pcm: Buffer;
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
} {
  // Fallback if buffer is raw headerless PCM (24kHz mono 16-bit LE)
  if (
    wavBuffer.length < 12 ||
    wavBuffer.toString('ascii', 0, 4) !== 'RIFF' ||
    wavBuffer.toString('ascii', 8, 12) !== 'WAVE'
  ) {
    return {
      pcm: wavBuffer,
      sampleRate: 24000,
      numChannels: 1,
      bitsPerSample: 16,
    };
  }

  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  let dataStart = 44;
  let dataSize = Math.max(0, wavBuffer.length - 44);

  let offset = 12;
  while (offset + 8 <= wavBuffer.length) {
    const chunkId = wavBuffer.toString('ascii', offset, offset + 4);
    const chunkSize = wavBuffer.readUInt32LE(offset + 4);
    const bodyOffset = offset + 8;

    if (chunkId === 'fmt ' && bodyOffset + 16 <= wavBuffer.length) {
      numChannels = wavBuffer.readUInt16LE(bodyOffset + 2) || 1;
      sampleRate = wavBuffer.readUInt32LE(bodyOffset + 4) || 24000;
      bitsPerSample = wavBuffer.readUInt16LE(bodyOffset + 14) || 16;
    } else if (chunkId === 'data') {
      dataStart = bodyOffset;
      dataSize = Math.min(chunkSize, Math.max(0, wavBuffer.length - bodyOffset));
      break;
    }

    // Chunks are word-aligned (even byte boundaries)
    offset = bodyOffset + chunkSize + (chunkSize % 2);
  }

  return {
    pcm: wavBuffer.subarray(dataStart, dataStart + dataSize),
    sampleRate,
    numChannels,
    bitsPerSample,
  };
}

function buildWavFromPcm(
  pcmBuffer: Buffer,
  sampleRate = 24000,
  numChannels = 1,
  bitsPerSample = 16
): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

// Synthesize a single expressive character line with Gemini 3.8 Flash TTS (Interactions API)
app.post('/api/tts/line', async (req, res) => {
  try {
    const {
      text,
      voice = 'Puck',
      style = 'Expressive, lifelike voice acting with rich natural emotion',
    } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Dialogue line text cannot be empty.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Please check Settings > Secrets.',
      });
    }

    const validVoices = new Set(['Charon', 'Fenrir', 'Kore', 'Zephyr', 'Puck']);
    const chosenVoice = validVoices.has(voice) ? voice : 'Puck';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-tts',
      input: [
        {
          type: 'text',
          text: text.trim(),
          annotations: [
            {
              type: 'speech_metadata',
              style: String(style).trim() || 'Expressive, vivid, lifelike voice acting',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice: chosenVoice,
          },
        ],
      },
      store: false,
    });

    const rawAudioBase64 = interaction.output_audio?.data;
    if (!rawAudioBase64) {
      return res.status(500).json({
        error: 'No audio was returned for this dialogue line.',
      });
    }

    const rawBuffer = Buffer.from(rawAudioBase64, 'base64');
    const parsed = extractPcmFromWav(rawBuffer);
    const bytesPerSecond = (parsed.sampleRate * parsed.numChannels * parsed.bitsPerSample) / 8;
    const durationSec = bytesPerSecond > 0 ? Number((parsed.pcm.length / bytesPerSecond).toFixed(2)) : 0;

    // Ensure returned base64 is a clean playable WAV file
    const isWav =
      rawBuffer.length >= 12 &&
      rawBuffer.toString('ascii', 0, 4) === 'RIFF' &&
      rawBuffer.toString('ascii', 8, 12) === 'WAVE';
    const finalWavBase64 = isWav
      ? rawAudioBase64
      : buildWavFromPcm(parsed.pcm, parsed.sampleRate, parsed.numChannels, parsed.bitsPerSample).toString('base64');

    return res.json({
      audioBase64: finalWavBase64,
      mimeType: 'audio/wav',
      sampleRate: parsed.sampleRate,
      durationSec,
      voice: chosenVoice,
    });
  } catch (err: any) {
    console.error('Error in /api/tts/line:', err);
    return res.status(500).json({
      error: err?.message || 'Failed to synthesize character line.',
    });
  }
});

// Stitch multiple character WAV clips into one seamless scene WAV with exact pause gaps
app.post('/api/tts/stitch', async (req, res) => {
  try {
    const { segments } = req.body;
    if (!Array.isArray(segments) || segments.length === 0) {
      return res.status(400).json({ error: 'No audio segments provided to stitch.' });
    }

    let sampleRate = 24000;
    let numChannels = 1;
    let bitsPerSample = 16;
    const pcmParts: Buffer[] = [];

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (!seg?.audioBase64 || typeof seg.audioBase64 !== 'string') continue;

      const wavBuf = Buffer.from(seg.audioBase64, 'base64');
      const parsed = extractPcmFromWav(wavBuf);

      if (pcmParts.length === 0) {
        sampleRate = parsed.sampleRate;
        numChannels = parsed.numChannels;
        bitsPerSample = parsed.bitsPerSample;
      }

      pcmParts.push(parsed.pcm);

      // Add silence gap between lines (except after the final line)
      if (i < segments.length - 1) {
        const pauseMs = Math.max(0, Math.min(4000, Number(seg.pauseAfterMs) || 350));
        if (pauseMs > 0) {
          const blockAlign = (numChannels * bitsPerSample) / 8;
          const silenceFrames = Math.round(sampleRate * (pauseMs / 1000));
          const silenceBuf = Buffer.alloc(silenceFrames * blockAlign);
          pcmParts.push(silenceBuf);
        }
      }
    }

    if (pcmParts.length === 0) {
      return res.status(400).json({ error: 'No valid audio segments to stitch.' });
    }

    const combinedPcm = Buffer.concat(pcmParts);
    const fullWav = buildWavFromPcm(combinedPcm, sampleRate, numChannels, bitsPerSample);
    const bytesPerSecond = (sampleRate * numChannels * bitsPerSample) / 8;
    const durationSec = bytesPerSecond > 0 ? Number((combinedPcm.length / bytesPerSecond).toFixed(2)) : 0;

    return res.json({
      audioBase64: fullWav.toString('base64'),
      mimeType: 'audio/wav',
      sampleRate,
      durationSec,
    });
  } catch (err: any) {
    console.error('Error in /api/tts/stitch:', err);
    return res.status(500).json({
      error: err?.message || 'Failed to stitch scene audio.',
    });
  }
});

// AI Emotion Director: Turns any raw video script or story prompt into a cast + expressive tagged lines
app.post('/api/tts/direct-scene', async (req, res) => {
  try {
    const { prompt: userPrompt } = req.body;
    if (!userPrompt || typeof userPrompt !== 'string' || !userPrompt.trim()) {
      return res.status(400).json({ error: 'Please paste a script or describe your video scene.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You are a master film voice director and casting specialist.
Given a user's script or video scene idea (which may include men, women, children, elders, narrator, villains), cast every speaking character with a distinct voice archetype and rewrite/format the dialogue into rich, emotionally expressive lines ready for expressive voice acting.

Allowed archetypeId values:
male-warm, male-deep, male-energetic, female-warm, female-bright, female-dramatic, child-boy, child-girl, elder-male, elder-female, narrator, villain

Allowed emotionId values:
neutral, excited, joyful, amused, sad, crying, angry, scared, whisper, surprised, loving, determined, sleepy, panicked

Allowed intensity values:
subtle, expressive, theatrical

Allowed vocal burst tags to embed naturally inside dialogue lines where emotion peaks:
<argh> <breath> <cackle> <cheer> <chuckle> <chuckles> <cough> <cry> <exhales> <gasp> <giggle> <groan> <growl> <grr> <grunt> <heavy breath> <hiss> <laugh> <laughter> <long pause> <moan> <pant> <pff> <phew> <scream> <short pause> <shout> <shriek> <sigh> <sighs> <sneeze> <yawn> <whispers> <whispering> <whimper> <tsk> <throat-clearing> <sob> <snicker> <snort>

Rules:
1. Keep dialogue faithful if the user pasted an existing script, adding ONLY natural vocal burst tags and pauses to elevate emotion.
2. If the user gave a short idea/premise, write 5 to 10 vivid, emotionally dynamic dialogue lines across the characters they requested (including children, male, female roles as described).
3. Make every line's emotionId and intensity feel dramatic and alive—not flat or monotone.
4. Keep pauseAfterMs realistic for film dialogue (200 to 900 ms).
5. Character names inside lines.characterName MUST exactly match one of the entries in characters[].name.`,
      input: userPrompt.trim(),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            characters: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  archetypeId: {
                    type: 'string',
                    enum: [
                      'male-warm',
                      'male-deep',
                      'male-energetic',
                      'female-warm',
                      'female-bright',
                      'female-dramatic',
                      'child-boy',
                      'child-girl',
                      'elder-male',
                      'elder-female',
                      'narrator',
                      'villain',
                    ],
                  },
                  defaultEmotionId: { type: 'string' },
                },
                required: ['name', 'archetypeId', 'defaultEmotionId'],
              },
            },
            lines: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  characterName: { type: 'string' },
                  text: { type: 'string' },
                  emotionId: { type: 'string' },
                  intensity: {
                    type: 'string',
                    enum: ['subtle', 'expressive', 'theatrical'],
                  },
                  pauseAfterMs: { type: 'integer' },
                  customDirection: { type: 'string' },
                },
                required: ['characterName', 'text', 'emotionId', 'intensity', 'pauseAfterMs'],
              },
            },
          },
          required: ['title', 'characters', 'lines'],
        },
      },
    });

    const rawJson = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(rawJson);

    return res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/tts/direct-scene:', err);
    return res.status(500).json({
      error: err?.message || 'Failed to direct scene with AI.',
    });
  }
});

// Server bootstrap with Vite integration
async function bootstrap() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, () => {
    console.log(`[Sleep ASMR & Voice Over Studio] Running on http://localhost:${port}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
});
