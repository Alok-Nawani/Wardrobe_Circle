import { GoogleGenerativeAI } from '@google/generative-ai';
import axios from 'axios';
import ClosetItem from '../models/ClosetItem.model.js';
import ApiError from '../utils/ApiError.js';
import { generateAffiliateLinks } from './affiliate.service.js';

// Lazy init - only create client if API key exists to avoid startup crash
let genAI = null;
const getGemini = () => {
  if (!genAI) {
    if (!process.env.GEMINI_API_KEY) {
      throw new ApiError(503, 'AI Stylist is not configured. Please add GEMINI_API_KEY.');
    }
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

/**
 * Fetches real-time weather from OpenWeatherMap API
 */
const getRealTimeWeather = async (lat, lng) => {
  try {
    const res = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        lat,
        lon: lng,
        appid: process.env.OPENWEATHER_API_KEY || 'mock_key_for_dev',
        units: 'metric',
      },
    });
    const data = res.data;
    return {
      temperature: data.main.temp,
      condition: data.weather[0].main,
      description: data.weather[0].description,
    };
  } catch (err) {
    console.error('Weather API failed, using fallback metrics', err.message);
    return { temperature: 25, condition: 'Clear', description: 'clear sky' };
  }
};

/**
 * AI Styling Engine Pipeline
 * 
 * @param {Object} user - The mongoose User doc
 * @param {string} occasion - The target event (e.g. "Formal Indoors")
 * @param {number} lat - User latitude
 * @param {number} lng - User longitude
 */
export const getAIStylingRecommendation = async (user, occasion, lat, lng) => {
  // 1. Fetch Weather Data
  const weather = await getRealTimeWeather(lat, lng);

  // 2. Fetch User's Digital Twin Closet
  const closetItems = await ClosetItem.find({ owner: user._id }).lean();
  
  if (!closetItems || closetItems.length === 0) {
    throw new ApiError(400, "Your digital closet is empty. Add items first to get AI styling!");
  }

  const formattedCloset = closetItems.map(item => 
    `- ${item.color.join('/')} ${item.brand || ''} ${item.name} (${item.category}) [Suitable for: ${item.weatherSuitability.join(',')}]`
  ).join('\n');

  const systemPrompt = `
You are an expert personal stylist and sustainable fashion advisor.
Your goal is to create the perfect Outfit Of The Day (OOTD) for the user using ONLY items from their provided "Digital Twin Closet".

CONTEXT:
- Occasion: ${occasion}
- Weather: ${weather.temperature}°C, ${weather.condition} (${weather.description})
- User's Style Preferences: ${user.stylePreferences?.aesthetics?.join(', ') || 'Modern Minimalist'}

USER'S DIGITAL CLOSET:
${formattedCloset}

INSTRUCTIONS:
1. Select a cohesive outfit from the closet that fits the occasion, weather, and user preferences.
2. Provide a "StylingJustification" explaining why these pieces work together and fit the weather/event context.
3. Identify exactly ONE critical "StyleGap" (e.g. "Men's Lilac Pastel Kurta" or "Waterproof Chelsea Boots") that is missing from their closet which would elevate this look or fill a seasonal fashion trend gap.

OUTPUT FORMAT:
You MUST output STRICTLY VALID JSON without any markdown blocks, backticks, or extra text. Use this exact structure:
{
  "OutfitOfTheDay": ["Item Name 1", "Item Name 2"],
  "StylingJustification": "Explanation...",
  "StyleGap": "Specific missing item description"
}
  `;

  // 3. Call LLM (Gemini)
  try {
    const model = getGemini().getGenerativeModel({ model: 'gemini-2.5-flash', generationConfig: { responseMimeType: "application/json" } });
    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();
    
    // Clean up response if the model accidentally includes markdown
    const cleanJsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const aiOutput = JSON.parse(cleanJsonStr);

    // 4. Generate Affiliate Links for the Style Gap
    const affiliateLinks = generateAffiliateLinks(aiOutput.StyleGap);

    return {
      weather,
      outfit: aiOutput.OutfitOfTheDay,
      justification: aiOutput.StylingJustification,
      styleGap: {
        item: aiOutput.StyleGap,
        shopLinks: affiliateLinks,
      }
    };
  } catch (error) {
    console.error('LLM API Error:', error);
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, 'AI Styling Engine failed to generate recommendation');
  }
};
