const Track = require('../models/Track');
const User = require('../models/User');

// @desc    Get all tracks
// @route   GET /api/tracks
// @access  Public
const getAllTracks = async (req, res) => {
  try {
    const { search, genre, sort } = req.query;
    let query = {};

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by genre
    if (genre) {
      query.genre = genre;
    }

    // Build query
    let tracksQuery = Track.find(query).populate('uploadedBy', 'name email');

    // Sorting
    if (sort === 'popular') {
      tracksQuery = tracksQuery.sort({ plays: -1 });
    } else if (sort === 'recent') {
      tracksQuery = tracksQuery.sort({ createdAt: -1 });
    } else if (sort === 'likes') {
      tracksQuery = tracksQuery.sort({ likes: -1 });
    } else {
      tracksQuery = tracksQuery.sort({ createdAt: -1 });
    }

    const tracks = await tracksQuery;

    res.json({
      success: true,
      count: tracks.length,
      data: tracks,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single track
// @route   GET /api/tracks/:id
// @access  Public
const getTrack = async (req, res) => {
  try {
    const track = await Track.findById(req.params.id).populate('uploadedBy', 'name email avatar');

    if (!track) {
      return res.status(404).json({ message: 'Track not found' });
    }

    res.json({
      success: true,
      data: track,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create new track
// @route   POST /api/tracks
// @access  Private
const createTrack = async (req, res) => {
  try {
    const { title, artist, album, duration, audioUrl, coverUrl, genre } = req.body;

    // Validation
    if (!title || !artist || !duration || !audioUrl) {
      return res.status(400).json({ 
        message: 'Please provide title, artist, duration, and audioUrl' 
      });
    }

    const track = await Track.create({
      title,
      artist,
      album: album || 'Unknown Album',
      duration,
      audioUrl,
      coverUrl: coverUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop',
      genre: genre || 'Unknown',
      uploadedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: track,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update track
// @route   PUT /api/tracks/:id
// @access  Private
const updateTrack = async (req, res) => {
  try {
    let track = await Track.findById(req.params.id);

    if (!track) {
      return res.status(404).json({ message: 'Track not found' });
    }

    // Check if user is the owner
    if (track.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this track' });
    }

    track = await Track.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: track,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete track
// @route   DELETE /api/tracks/:id
// @access  Private
const deleteTrack = async (req, res) => {
  try {
    const track = await Track.findById(req.params.id);

    if (!track) {
      return res.status(404).json({ message: 'Track not found' });
    }

    // Check if user is the owner
    if (track.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this track' });
    }

    await track.deleteOne();

    res.json({
      success: true,
      message: 'Track deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Increment track plays
// @route   PUT /api/tracks/:id/play
// @access  Public
const incrementPlays = async (req, res) => {
  try {
    const track = await Track.findById(req.params.id);

    if (!track) {
      return res.status(404).json({ message: 'Track not found' });
    }

    track.plays += 1;
    await track.save();

    res.json({
      success: true,
      data: track,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Like/Unlike track
// @route   PUT /api/tracks/:id/like
// @access  Private
const toggleLike = async (req, res) => {
  try {
    const track = await Track.findById(req.params.id);
    const user = await User.findById(req.user._id);

    if (!track) {
      return res.status(404).json({ message: 'Track not found' });
    }

    // Check if already liked
    const isLiked = user.likedSongs.includes(track._id);

    if (isLiked) {
      // Unlike
      user.likedSongs = user.likedSongs.filter(
        id => id.toString() !== track._id.toString()
      );
      track.likes -= 1;
    } else {
      // Like
      user.likedSongs.push(track._id);
      track.likes += 1;
    }

    await user.save();
    await track.save();

    res.json({
      success: true,
      isLiked: !isLiked,
      data: track,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user's liked tracks
// @route   GET /api/tracks/liked
// @access  Private
const getLikedTracks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('likedSongs');

    res.json({
      success: true,
      count: user.likedSongs.length,
      data: user.likedSongs,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllTracks,
  getTrack,
  createTrack,
  updateTrack,
  deleteTrack,
  incrementPlays,
  toggleLike,
  getLikedTracks,
};