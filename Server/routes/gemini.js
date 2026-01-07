const express = require('express');
const axios = require('axios');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();
const upload = multer();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn('GEMINI_API_KEY is not set.');
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');

// ✅ Create model ONCE - using latest available model
const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',
});

// TEST ENDPOINT: Check if API key is valid
router.get('/test-key', async (req, res) => {
  if (!GEMINI_API_KEY) {
    return res.json({ status: 'error', message: 'GEMINI_API_KEY not set' });
  }
  
  // Try a simple HTTP request to test the key
  try {
    const response = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`
    );
    return res.json({ 
      status: 'success', 
      message: 'API key is valid',
      models: response.data.models?.map(m => m.name) || []
    });
  } catch (err) {
    return res.json({ 
      status: 'error', 
      message: err.response?.data || err.message,
      statusCode: err.response?.status 
    });
  }
});

// Utility: remove ```json ```
function stripCodeFences(text) {
  if (!text) return text;
  return text
    .replace(/^```json/i, '')
    .replace(/^```/i, '')
    .replace(/```$/i, '')
    .trim();
}

/* -------------------- TEXT ENDPOINT -------------------- */
router.post('/gemini', async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
    }

    const { food, mode = 'nutrition', userId, authToken } = req.body;

    if (!food) {
      return res.status(400).json({ error: 'food is required' });
    }

    let userDetails = {};

    if (mode === 'health_check' && userId && authToken) {
      try {
        const GOAL_API_URL =
          process.env.GOAL_API_URL || 'http://localhost:8000/api/goal/user';

        const resp = await axios.get(`${GOAL_API_URL}/${userId}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });

        userDetails = resp.data;
      } catch (err) {
        console.error('Failed to fetch user details:', err.message);
        console.error('Error details:', err.response?.data || err.message);
        return res.status(401).json({ 
          error: 'Failed to fetch user details',
          details: err.response?.data || err.message 
        });
      }
    }

    let prompt;

    if (mode === 'nutrition') {
      prompt = `
Return ONLY valid JSON for ${food}:
{
  "calories": "",
  "protein": "",
  "fat": "",
  "fiber": "",
  "carbohydrates": "",
  "sugar": "",
  "cholesterol": ""
}
No explanation. No markdown.
`;
    } else if (mode === 'health_check') {
      prompt = `
Hi ${userDetails.username || 'User'},
Is "${food}" healthy or unhealthy for this person?

Age: ${userDetails.age || 'unknown'}
Gender: ${userDetails.gender || 'unknown'}
Height: ${userDetails.height || 'unknown'}
Weight: ${userDetails.currentWeight || 'unknown'}
Activity: ${userDetails.activity || 'unknown'}

Reply in 2–3 friendly sentences using the user's name.
`;
    } else {
      return res.status(400).json({ error: 'Invalid mode' });
    }

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    if (mode === 'nutrition') {
      const clean = stripCodeFences(text);
      return res.json(JSON.parse(clean));
    }

    res.json({ response: text });

  } catch (err) {
    console.error('Gemini error:', err.message);
    res.status(500).json({
      error: 'Gemini request failed',
      details: err.message,
    });
  }
});

/* -------------------- IMAGE ENDPOINT -------------------- */
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image required' });
    }

    const prompt = `
Analyze the food in the image.
Return ONLY JSON in this format:

{
  "food_items": [
    {
      "name": "",
      "calories": 0,
      "protein_g": 0,
      "fat_g": 0,
      "carbohydrates_g": 0,
      "fiber_g": 0,
      "cholesterol_mg": 0,
      "sugar_g": 0
    }
  ]
}
`;

    const imageBase64 = req.file.buffer.toString('base64');

    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: req.file.mimetype,
          data: imageBase64,
        },
      },
    ]);

    const clean = stripCodeFences(result.response.text());
    res.json(JSON.parse(clean));

  } catch (err) {
    console.error('Gemini image error:', err.message);
    res.status(500).json({
      error: 'Image analysis failed',
      details: err.message,
    });
  }
});

module.exports = router;
