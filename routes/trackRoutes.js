const express = require('express');
const router = express.Router();
const {
  getAllTracks,
  getTrack,
  createTrack,
  updateTrack,
  deleteTrack,
  incrementPlays,
  toggleLike,
  getLikedTracks,
} = require('../controllers/trackController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(getAllTracks)
  .post(protect, createTrack);

router.get('/liked', protect, getLikedTracks);

router.route('/:id')
  .get(getTrack)
  .put(protect, updateTrack)
  .delete(protect, deleteTrack);

router.put('/:id/play', incrementPlays);
router.put('/:id/like', protect, toggleLike);

module.exports = router;