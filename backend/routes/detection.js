const express = require('express');
const path = require('path');
const Video = require('../models/Video');
const { protect } = require('../middleware/auth');
const { analyzeVideo, mockDetection } = require('../services/hiveDetection');

const router = express.Router();

// POST /api/detection/:videoId  — trigger detection on an uploaded video
router.post('/:videoId', protect, async (req, res) => {
  try {
    const video = await Video.findOne({ _id: req.params.videoId, userId: req.user._id });

    if (!video) {
      return res.status(404).json({ error: 'Video not found.' });
    }

    if (video.status === 'processing') {
      return res.status(409).json({ error: 'Detection is already in progress for this video.' });
    }

    if (video.status === 'completed' && video.detection) {
      return res.json({
        message: 'Video has already been analyzed.',
        detection: video.detection,
        videoId: video._id,
      });
    }

    // Mark as processing
    video.status = 'processing';
    await video.save();

    // Run detection (use mock if no API key in dev)
    let detectionResult;
    if (!process.env.HIVE_API_KEY || process.env.NODE_ENV === 'test') {
      console.warn('⚠️  No HIVE_API_KEY set — using mock detection result.');
      detectionResult = mockDetection();
    } else {
      const filePath = path.join(__dirname, '..', video.filePath);
      detectionResult = await analyzeVideo(filePath);
    }

    // Save results
    video.detection = detectionResult;
    video.status = 'completed';
    await video.save();

    // Increment user submission count
    await video.userId; // already loaded

    res.json({
      message: 'Detection completed.',
      detection: detectionResult,
      videoId: video._id,
    });
  } catch (error) {
    console.error('Detection error:', error);

    // Mark video as failed
    try {
      await Video.findByIdAndUpdate(req.params.videoId, {
        status: 'failed',
        errorMessage: error.message,
      });
    } catch (_) {}

    res.status(500).json({ error: error.message || 'Detection failed. Please try again.' });
  }
});

// GET /api/detection/:videoId/result — get cached detection result
router.get('/:videoId/result', protect, async (req, res) => {
  try {
    const video = await Video.findOne({
      _id: req.params.videoId,
      userId: req.user._id,
    }).select('status detection errorMessage');

    if (!video) {
      return res.status(404).json({ error: 'Video not found.' });
    }

    res.json({
      status: video.status,
      detection: video.detection || null,
      error: video.errorMessage || null,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch detection result.' });
  }
});

module.exports = router;
