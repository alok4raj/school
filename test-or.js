const axios = require('axios');
require('dotenv').config();

async function testOpenRouter() {
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3-8b-instruct:free',
        messages: [{ role: 'user', content: 'Say hello' }]
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('SUCCESS:', response.data.choices[0].message.content);
  } catch (error) {
    console.error('ERROR:', error.response ? error.response.status : error.message);
    if (error.response) console.error(JSON.stringify(error.response.data, null, 2));
  }
}

testOpenRouter();
