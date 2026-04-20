const express = require('express');
const path = require('path');
const fs = require('fs');
const Video = require('../models/Video');
const { protect } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// POST /api/videos — upload a new video
router.post(
  '/',
  protect,
  upload.single('video'),
  handleUploadError,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No video file provided.' });
      }

      const video = await Video.create({
        userId: req.user._id,
        originalName: req.file.originalname,
        storedName: req.file.filename,
        filePath: path.join('uploads', req.file.filename),
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        caseNotes: req.body.notes || '',
        isUrgent: req.body.isUrgent === 'true',
        status: 'pending',
      });

      res.status(201).json({
        message: 'Video uploaded successfully.',
        video: {
          _id: video._id,
          originalName: video.originalName,
          fileSize: video.fileSize,
          status: video.status,
          createdAt: video.createdAt,
        },
      });
    } catch (error) {
      // Clean up uploaded file if DB save fails
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      console.error('Video upload error:', error);
      res.status(500).json({ error: 'Failed to save video. Please try again.' });
    }
  }
);

// GET /api/videos — list user's videos
router.get('/', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const [videos, total] = await Promise.all([
      Video.find({ userId: req.user._id })
        .select('-detection.rawResponse') // omit large raw field
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Video.countDocuments({ userId: req.user._id }),
    ]);

    res.json({
      videos,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch videos.' });
  }
});

// GET /api/videos/:id — single video detail
router.get('/:id', protect, async (req, res) => {
  try {
    const video = await Video.findOne({ _id: req.params.id, userId: req.user._id }).select(
      '-detection.rawResponse'
    );
    if (!video) return res.status(404).json({ error: 'Video not found.' });
    res.json({ video });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch video.' });
  }
});

// PATCH /api/videos/:id — update notes / urgency
router.patch('/:id', protect, async (req, res) => {
  try {
    const allowed = ['caseNotes', 'isUrgent'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const video = await Video.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    ).select('-detection.rawResponse');

    if (!video) return res.status(404).json({ error: 'Video not found.' });
    res.json({ video });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/videos/:id — soft-delete (data right to erasure)
router.delete('/:id', protect, async (req, res) => {
  try {
    const video = await Video.findOne({ _id: req.params.id, userId: req.user._id });
    if (!video) return res.status(404).json({ error: 'Video not found.' });

    // Hard delete the file from disk
    const fullPath = path.join(__dirname, '..', video.filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    // Soft delete in DB to preserve case history
    video.isDeleted = true;
    video.deletedAt = new Date();
    await video.save();

    res.json({ message: 'Video deleted. Your data has been removed from our servers.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete video.' });
  }
});

module.exports = router;
