const express = require('express');
const Report = require('../models/Report');
const Video = require('../models/Video');
const { protect } = require('../middleware/auth');
const {
  getAllPlatforms,
  getReportUrl,
  detectPlatformFromUrl,
} = require('../services/platformReporting');

const router = express.Router();

// GET /api/reports/platforms — list all supported platforms with report info
router.get('/platforms', (req, res) => {
  res.json({ platforms: getAllPlatforms() });
});

// POST /api/reports — initiate a platform report
router.post('/', protect, async (req, res) => {
  try {
    const { videoId, platform, contentUrl, notes } = req.body;

    if (!videoId || !contentUrl) {
      return res.status(400).json({ error: 'videoId and contentUrl are required.' });
    }

    // Verify video belongs to user
    const video = await Video.findOne({ _id: videoId, userId: req.user._id });
    if (!video) return res.status(404).json({ error: 'Video not found.' });

    // Auto-detect platform if not provided
    const resolvedPlatform = platform || detectPlatformFromUrl(contentUrl);
    const reportUrl = getReportUrl(resolvedPlatform, contentUrl);

    const report = await Report.create({
      videoId,
      userId: req.user._id,
      platform: resolvedPlatform,
      contentUrl,
      reportUrl,
      notes,
      status: 'initiated',
    });

    res.status(201).json({
      message: 'Report case created.',
      report,
      reportUrl, // Frontend opens this in a new tab
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ error: 'Failed to create report.' });
  }
});

// GET /api/reports — list user's reports
router.get('/', protect, async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user._id })
      .populate('videoId', 'originalName detection.verdict createdAt')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ reports });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports.' });
  }
});

// GET /api/reports/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user._id }).populate(
      'videoId',
      'originalName detection'
    );
    if (!report) return res.status(404).json({ error: 'Report not found.' });
    res.json({ report });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch report.' });
  }
});

// PATCH /api/reports/:id — update status, reference number, notes
router.patch('/:id', protect, async (req, res) => {
  try {
    const allowed = ['status', 'referenceNumber', 'notes', 'followUpDate'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const report = await Report.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!report) return res.status(404).json({ error: 'Report not found.' });
    res.json({ report });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
