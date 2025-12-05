const fs = require('fs');
const path = require('path');

// @desc    Upload audio file
// @route   POST /api/upload/audio
// @access  Private
const uploadAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    // Get file URL (accessible via express static)
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    
    // For local files, we'll estimate duration from file size
    // (You can use a library like 'music-metadata' for accurate duration)
    const duration = 180; // Default 3 minutes

    res.json({
      success: true,
      url: fileUrl,
      publicId: req.file.filename,
      duration: duration,
    });
  } catch (error) {
    console.error(error);
    // Delete local file if upload failed
    if (req.file && req.file.path) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
};

// @desc    Upload cover image
// @route   POST /api/upload/cover
// @access  Private
const uploadCover = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    res.json({
      success: true,
      url: fileUrl,
      publicId: req.file.filename,
    });
  } catch (error) {
    console.error(error);
    if (req.file && req.file.path) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
};

module.exports = {
  uploadAudio,
  uploadCover,
};