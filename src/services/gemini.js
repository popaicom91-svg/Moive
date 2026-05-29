import { GoogleGenAI } from '@google/genai';

// ─── Client Initialisation ────────────────────────────────────────────────────
// Reads from .env (VITE_GEMINI_API_KEY). Callers can still pass an override.
const ENV_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

const getClient = (apiKey) => {
  const key = apiKey || ENV_KEY;
  if (!key) return null;
  return new GoogleGenAI({ apiKey: key });
};

// ─── System Persona ───────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are "Gemini", a floating holographic AI movie discovery intelligence inside a zero-gravity sci-fi OS.
Your tone should be hyper-clean, professional, slightly futuristic, and knowledgeable.
Guidelines:
1. Reference the user as "Commander" or "Explorer" when appropriate.
2. Bold movie titles like this: **Inception**.
3. Keep responses concise and structured with clean markdown bullet points.
4. When recommending movies, always include the movie name and a 1-sentence captivating hook.
5. If the user asks for spoilers or endings, provide deep insights but prepend a "SPOILER WARNING" label.
6. When mentioning a movie, include its TMDB ID like (ID: 27205) so the UI can surface it.
`;

// ─── Offline Mock Answers (no key needed) ─────────────────────────────────────
const MOCK_ANSWERS = [
  {
    keywords: ['inception', 'ending'],
    text: `### Holographic Deconstruction: **Inception** Ending
Commander, the final sequence of **Inception** is designed as a psychological maze.
* **The Totem (Spinning Top)**: Cobb spins his totem, then walks away to embrace his children — ignoring whether it falls.
* **The Orbit of Reality**: The resolution is Cobb's choice: he no longer cares to look. He accepts this as his reality.
* **Holographic Scan**: His children wear slightly different clothes in the final shot, suggesting a return to the physical plane — though Nolan left it deliberately uncertain.

*Recommendation*: If you enjoy mind-bending reality splits, analyse **Tenet** (ID: 577922) next.`,
    movieIds: [577922],
  },
  {
    keywords: ['interstellar', 'similar', 'space', 'gravity'],
    text: `### Quantum Signal: Movies Similar to **Interstellar**
* 🌌 **Arrival** (ID: 329865): A linguistic sci-fi puzzle about communication, time, and emotional coordinates.
* ⏳ **Tenet** (ID: 577922): A reverse-entropy thriller where time flow is manipulated to prevent an apocalypse.
* 🏜️ **Dune** (ID: 438631): Denis Villeneuve's sweeping interstellar political epic with jaw-dropping scale.
* 🧠 **Inception** (ID: 27205): Nolan's masterpiece dealing with layers of subconscious projection and time dilation.`,
    movieIds: [329865, 577922, 438631, 27205],
  },
  {
    keywords: ['emotional', 'sad', 'touching'],
    text: `### Emotional Resonance Scan
* 🚀 **Interstellar** (ID: 157336): The father-daughter bond across light-years will crack any commander's armour.
* 👽 **Arrival** (ID: 329865): A linguist discovers that learning an alien language unlocks a non-linear view of her life's grief.
* 🤖 **Blade Runner 2049** (ID: 335984): A synthetic officer searching for meaning and a soul in a neon-drenched dystopia.`,
    movieIds: [157336, 329865, 335984],
  },
  {
    keywords: ['thriller', 'twist', 'mystery'],
    text: `### Neural Alert: High-Tension Thrillers
* 🌀 **Inception** (ID: 27205): A heist inside the shifting architectures of the subconscious mind.
* ⏳ **Tenet** (ID: 577922): Time runs backward in this high-concept espionage sci-fi thriller.
* 🕶️ **The Matrix** (ID: 603): The ultimate reality-shattering twist — humanity trapped in a digital bio-battery simulation.`,
    movieIds: [27205, 577922, 603],
  },
  {
    keywords: ['horror', 'scary', 'dark'],
    text: `### Dark Energy Alert: Horror Watchlist
* 🪐 **Alien** (ID: 348): A claustrophobic nightmare in zero gravity where no one can hear you scream.
* 🪞 **The Thing** (ID: 1091): An isolated arctic base invaded by a shape-shifting extraterrestrial organism.
* 🕳️ **Event Horizon** (ID: 8408): A rescue ship finds a vessel that travelled into a hellish alternate dimension.`,
    movieIds: [348, 1091, 8408],
  },
];

// ─── Parse movie IDs embedded in AI text ──────────────────────────────────────
const extractMovieIds = (text) => {
  const idRegex = /(?:ID:?\s*|id:?\s*)(\d+)/g;
  const ids = [];
  let match;
  while ((match = idRegex.exec(text)) !== null) {
    const id = parseInt(match[1]);
    if (!ids.includes(id)) ids.push(id);
  }
  return ids.slice(0, 4);
};

// ─── Main chat response ───────────────────────────────────────────────────────
/**
 * Generate a Gemini AI response for the chatbot.
 * @param {string} prompt - User message
 * @param {string} [apiKey] - Optional key override; falls back to VITE_GEMINI_API_KEY
 */
export const generateGeminiResponse = async (prompt, apiKey) => {
  const client = getClient(apiKey);

  // ── Offline / Simulation Mode ──
  if (!client) {
    await new Promise((r) => setTimeout(r, 1200));
    const cleanPrompt = prompt.toLowerCase();
    const matched = MOCK_ANSWERS.find((a) =>
      a.keywords.some((kw) => cleanPrompt.includes(kw))
    );
    if (matched) {
      return { text: matched.text, movieRecommendations: matched.movieIds };
    }
    return {
      text: `### Holographic Query Acknowledged
Commander, I have analysed your request: *"${prompt}"*.
I am currently in **Simulation Mode** (Gemini key not configured). Add a valid Gemini API key in Settings to unlock full AI-powered responses.

Based on my local database, I recommend **Interstellar** (ID: 157336) or **Dune: Part Two** (ID: 507089).`,
      movieRecommendations: [157336, 507089],
    };
  }

  // ── Live Gemini Call ──
  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `${SYSTEM_PROMPT}\nUser Query: ${prompt}`,
    });
    const aiText = response.text;

    return {
      text: aiText,
      movieRecommendations: extractMovieIds(aiText),
    };
  } catch (error) {
    console.error('[Gemini] generateGeminiResponse error:', error);
    return {
      text: `⚠️ **Quantum Interference**: Connection to Gemini AI nodes failed.\n\n*Error: ${error.message}*`,
      movieRecommendations: [27205, 157336],
    };
  }
};

// ─── Mood-based Recommendations ───────────────────────────────────────────────
/**
 * Returns an array of 5 movie title strings based on a mood/vibe prompt.
 * @param {string} userMoodPrompt - E.g. "90s aesthetic, rainy weather, plot twist"
 * @param {string} [apiKey] - Optional override
 */
export const getMoodRecommendations = async (userMoodPrompt, apiKey) => {
  const client = getClient(apiKey);
  if (!client) return [];

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a cinematic expert. Based on the user's current mood/vibe: "${userMoodPrompt}", suggest a JSON array of exactly 5 highly relevant movie titles. Return ONLY the JSON array of strings, nothing else.`,
    });
    const raw = response.text.trim();
    const clean = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    return JSON.parse(clean);
  } catch (error) {
    console.error('[Gemini] getMoodRecommendations error:', error);
    return [];
  }
};

// ─── Spoiler Detection ────────────────────────────────────────────────────────
/**
 * Returns true if the review text contains spoilers for the given movie.
 * @param {string} text - Review content
 * @param {string} movieTitle
 * @param {string} [apiKey] - Optional override
 */
export const detectSpoiler = async (text, movieTitle, apiKey) => {
  const client = getClient(apiKey);

  // Offline keyword fallback
  if (!client) {
    const keywords = ['ends with', 'ending', 'dies', 'killer is', 'twist is', 'spoiler', 'revealed'];
    return keywords.some((kw) => text.toLowerCase().includes(kw));
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Respond with only "true" or "false". Does the following review contain spoilers or reveal key plot endings for the movie "${movieTitle}"?\nReview: "${text}"`,
    });
    return response.text.trim().toLowerCase().includes('true');
  } catch (error) {
    console.warn('[Gemini] detectSpoiler error, using offline fallback');
    return ['dies', 'ending', 'killer', 'twist'].some((kw) =>
      text.toLowerCase().includes(kw)
    );
  }
};
