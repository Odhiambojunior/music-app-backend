const express = require('express');
const router = express.Router();
const { uploadAudio, uploadCover } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/audio', protect, upload.single('audio'), uploadAudio);
router.post('/cover', protect, upload.single('cover'), uploadCover);

module.exports = router;