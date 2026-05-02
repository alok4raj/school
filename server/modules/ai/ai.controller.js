// modules/ai/ai.controller.js
// Three AI-powered endpoints: chat, summary, natural language search

const { askAI } = require('../../services/openrouter');

/**
 * POST /api/v1/ai/chat
 * School Q&A Chatbot — user asks questions about a specific school
 */
exports.chatWithSchool = async (req, res) => {
  try {
    const { schoolData, question } = req.body;

    if (!schoolData || !question) {
      return res.status(400).json({
        success: false,
        message: 'Both schoolData and question are required'
      });
    }

    const systemPrompt = `You are a helpful, friendly assistant for the India School Finder platform.
Answer questions about this school using ONLY the data provided below. Do not make up information.
If the data doesn't contain the answer, say "This information is not available in our records."
Keep answers concise (2-4 sentences max). Use a warm, helpful tone.
Format important data points in bold using **text** markdown.

School Data:
${JSON.stringify(schoolData, null, 2)}`;

    const answer = await askAI(systemPrompt, question);

    res.json({ success: true, data: { answer } });
  } catch (err) {
    console.error('AI Chat Error:', err.message);
    res.status(500).json({
      success: false,
      message: 'AI service is temporarily unavailable. Please try again.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

/**
 * POST /api/v1/ai/summary
 * Auto-generates a readable summary from raw school data
 */
exports.generateSummary = async (req, res) => {
  try {
    const { schoolData } = req.body;

    if (!schoolData) {
      return res.status(400).json({
        success: false,
        message: 'schoolData is required'
      });
    }

    const systemPrompt = `You are an education data analyst for India's school system.
Generate a 3-4 sentence plain English summary of this school for parents and citizens.
Highlight the most important information: location, type, management, category, and any notable features.
Make it informative yet easy to understand. Do NOT use markdown — return plain text only.
Write in third person (e.g., "This school is..." not "The school you're looking at...").`;

    const summary = await askAI(systemPrompt, JSON.stringify(schoolData));

    res.json({ success: true, data: { summary } });
  } catch (err) {
    console.error('AI Summary Error:', err.message);
    res.status(500).json({
      success: false,
      message: 'AI service is temporarily unavailable. Please try again.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

/**
 * POST /api/v1/ai/search
 * Natural Language Search — converts plain English query to structured MongoDB filters
 */
exports.naturalSearch = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const systemPrompt = `You are a search query parser for an Indian government school database.
Convert the user's natural language query into a JSON filter object for MongoDB.

Available filter fields (use EXACTLY these keys):
- "state": string (UPPERCASE, e.g., "UTTAR PRADESH", "KARNATAKA", "MAHARASHTRA")
- "district": string (UPPERCASE, e.g., "BANGALORE URBAN", "PATNA")
- "category": one of "Primary", "Primary with Upper Primary", "Upper Primary", "Secondary", "Higher Secondary", "Senior Secondary", "Primary to Sr. Secondary"
- "management": one of "Government", "Private Unaided", "Private Aided", "Central Government", "Local Body", "Others"
- "schoolType": one of "Boys", "Girls", "Co-educational"
- "locationType": one of "Rural", "Urban"

Rules:
1. ONLY include fields that the user explicitly mentions or clearly implies.
2. State and district names must be UPPERCASE.
3. If the user says "govt" or "sarkari", map to management: "Government".
4. If the user says "private", map to management: "Private Unaided".
5. If user mentions a city name, try to map it to a district.
6. Respond with ONLY valid JSON. No explanation, no markdown, no code fences.`;

    const raw = await askAI(systemPrompt, query);

    // Parse the AI response — clean any markdown fences if present
    let cleaned = raw.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const filters = JSON.parse(cleaned);

    res.json({
      success: true,
      data: {
        filters,
        interpretation: `Searching for: ${Object.entries(filters).map(([k, v]) => `${k}="${v}"`).join(', ')}`
      }
    });
  } catch (err) {
    console.error('AI Search Error:', err.message);

    // If JSON parse fails, return a helpful error
    if (err instanceof SyntaxError) {
      return res.status(422).json({
        success: false,
        message: 'Could not understand the search query. Please try rephrasing.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'AI service is temporarily unavailable. Please try again.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

/**
 * POST /api/v1/ai/translate
 * Translates text (like a school summary) into a regional Indian language
 */
exports.translateSchoolInfo = async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    if (!text || !targetLanguage) {
      return res.status(400).json({
        success: false,
        message: 'Both text and targetLanguage are required'
      });
    }

    const systemPrompt = `You are a professional translator for the Indian Government Schools Platform.
Translate the following text into ${targetLanguage}.
Keep the translation accurate, formal, and respectful.
If there are specific educational terms (like "Primary", "Upper Primary"), translate them to their standard ${targetLanguage} equivalents.
Do NOT add any extra conversational text. Return ONLY the translated text.`;

    const translation = await askAI(systemPrompt, text);

    res.json({ success: true, data: { translation } });
  } catch (err) {
    console.error('AI Translate Error:', err.message);
    res.status(500).json({
      success: false,
      message: 'AI Translation service is temporarily unavailable.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};
