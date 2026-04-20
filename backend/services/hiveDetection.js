const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const HIVE_API_URL = 'https://api.thehive.ai/api/v2/task/sync';
const HIVE_MODEL = 'deepfake_video'; // Hive's deepfake detection model

/**
 * Sends a video file to Hive AI for deepfake detection.
 * Hive AI docs: https://docs.thehive.ai/reference/visual-moderation
 *
 * @param {string} filePath - Absolute path to the video file
 * @returns {Object} Normalized detection result
 */
const analyzeVideo = async (filePath) => {
  if (!process.env.HIVE_API_KEY) {
    throw new Error('HIVE_API_KEY is not configured. Please add it to your .env file.');
  }

  if (!fs.existsSync(filePath)) {
    throw new Error('Video file not found for analysis.');
  }

  const form = new FormData();
  form.append('media', fs.createReadStream(filePath), {
    filename: path.basename(filePath),
    contentType: 'video/mp4',
  });

  let response;
  try {
    response = await axios.post(HIVE_API_URL, form, {
      headers: {
        Authorization: `Token ${process.env.HIVE_API_KEY}`,
        ...form.getHeaders(),
      },
      timeout: 120000, // 2 minute timeout for video processing
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
  } catch (error) {
    if (error.response) {
      const msg = error.response.data?.message || error.response.statusText;
      throw new Error(`Hive AI API error (${error.response.status}): ${msg}`);
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error('Detection timed out. The video may be too long. Please try a shorter clip.');
    }
    throw new Error(`Failed to reach detection service: ${error.message}`);
  }

  return normalizeHiveResponse(response.data);
};

/**
 * Converts raw Hive API response to our internal format.
 * Hive returns an array of per-frame detections; we aggregate to a single score.
 */
const normalizeHiveResponse = (rawResponse) => {
  try {
    // Hive response structure: { status: [{response: {output: [{classes: [...]}]}}] }
    const outputs = rawResponse?.status?.[0]?.response?.output;

    if (!outputs || !Array.isArray(outputs) || outputs.length === 0) {
      throw new Error('Unexpected response format from detection service.');
    }

    // Aggregate deepfake scores across all frames
    let totalDeepfakeScore = 0;
    let frameCount = 0;

    for (const frame of outputs) {
      const classes = frame?.classes || [];
      const deepfakeClass = classes.find(
        (c) => c.class === 'yes' || c.class === 'deepfake' || c.class === 'fake'
      );
      if (deepfakeClass !== undefined) {
        totalDeepfakeScore += deepfakeClass.score || 0;
        frameCount++;
      }
    }

    const confidence = frameCount > 0 ? totalDeepfakeScore / frameCount : 0;
    const isDeepfake = confidence >= 0.5;

    // Map confidence to verdict
    let verdict;
    if (confidence >= 0.9) verdict = 'deepfake';
    else if (confidence >= 0.7) verdict = 'likely_deepfake';
    else if (confidence >= 0.4) verdict = 'uncertain';
    else if (confidence >= 0.2) verdict = 'likely_authentic';
    else verdict = 'authentic';

    return {
      isDeepfake,
      confidence: Math.round(confidence * 1000) / 1000, // 3 decimal places
      verdict,
      modelVersion: HIVE_MODEL,
      rawResponse,
      detectedAt: new Date(),
    };
  } catch (err) {
    throw new Error(`Failed to parse detection results: ${err.message}`);
  }
};

/**
 * Returns a mock result for development/testing when no API key is set.
 * Remove this in production.
 */
const mockDetection = () => {
  const confidence = Math.random();
  const isDeepfake = confidence >= 0.5;
  let verdict;
  if (confidence >= 0.9) verdict = 'deepfake';
  else if (confidence >= 0.7) verdict = 'likely_deepfake';
  else if (confidence >= 0.4) verdict = 'uncertain';
  else if (confidence >= 0.2) verdict = 'likely_authentic';
  else verdict = 'authentic';

  return {
    isDeepfake,
    confidence: Math.round(confidence * 1000) / 1000,
    verdict,
    modelVersion: 'mock-v1',
    rawResponse: { mock: true },
    detectedAt: new Date(),
  };
};

module.exports = { analyzeVideo, mockDetection };
