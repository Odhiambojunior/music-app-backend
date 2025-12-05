const express = require('express');
const router = express.Router();
const {
  getAllPlaylists,
  getMyPlaylists,
  getPlaylist,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
} = require('../controllers/playlistController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(getAllPlaylists)
  .post(protect, createPlaylist);

router.get('/my', protect, getMyPlaylists);

router.route('/:id')
  .get(getPlaylist)
  .put(protect, updatePlaylist)
  .delete(protect, deletePlaylist);

router.put('/:id/tracks/:trackId', protect, addTrackToPlaylist);
router.delete('/:id/tracks/:trackId', protect, removeTrackFromPlaylist);

module.exports = router;