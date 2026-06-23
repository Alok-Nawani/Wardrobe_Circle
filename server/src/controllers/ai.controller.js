import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { getAIStylingRecommendation } from '../services/aiStyling.service.js';

// ── Get AI Stylist Recommendation ────────────────────────────
export const getStylistRecommendation = asyncHandler(async (req, res) => {
  const { occasion, lat, lng } = req.body;

  if (!occasion) throw new ApiError(400, 'Occasion is required for styling advice.');
  if (!lat || !lng) throw new ApiError(400, 'Location coordinates (lat, lng) are required for weather context.');

  const recommendation = await getAIStylingRecommendation(req.user, occasion, Number(lat), Number(lng));

  return res.status(200).json(
    new ApiResponse(200, recommendation, 'AI Stylist recommendation generated successfully')
  );
});
