// services/openrouter.js
// Reusable OpenRouter AI service — all AI calls go through here

const axios = require('axios');

const OR_BASE = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = process.env.OPENROUTER_MODEL || 'anthropic/claude-sonnet-4-5';

/**
 * Send a prompt to OpenRouter AI and get a response.
 * @param {string} systemPrompt - The system-level instructions
 * @param {string} userMessage - The user's message/query
 * @returns {string} The AI response content
 */
async function askAI(systemPrompt, userMessage) {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is not set in environment variables');
  }

  const response = await axios.post(
    OR_BASE,
    {
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      max_tokens: 1024,
      temperature: 0.7
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'X-Title': 'India School Finder',
        'HTTP-Referer': 'https://india-schools.app'
      },
      timeout: 30000 // 30 second timeout
    }
  );

  return response.data.choices[0].message.content;
}

module.exports = { askAI };
