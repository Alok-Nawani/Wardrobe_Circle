import axios from 'axios';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

const MAPS_KEY = () => process.env.GOOGLE_MAPS_API_KEY;

// Proxy Google Maps calls server-side so the API key is never exposed to the client

export const geocode = asyncHandler(async (req, res) => {
  const { address } = req.query;
  if (!address) throw new ApiError(400, 'address is required');

  const { data } = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
    params: { address, key: MAPS_KEY() },
  });

  return res.status(200).json(new ApiResponse(200, data.results, 'Geocoded'));
});

export const autocomplete = asyncHandler(async (req, res) => {
  const { input } = req.query;
  if (!input) throw new ApiError(400, 'input is required');

  const { data } = await axios.get(
    'https://maps.googleapis.com/maps/api/place/autocomplete/json',
    { params: { input, key: MAPS_KEY(), types: 'geocode', language: 'en' } }
  );

  return res.status(200).json(new ApiResponse(200, data.predictions, 'Autocomplete results'));
});
