const Playlist = require('../models/Playlist');
const User = require('../models/User');

// @desc    Get all playlists (public and user's own)
// @route   GET /api/playlists
// @access  Public
const getAllPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ isPublic: true })
      .populate('owner', 'name email avatar')
      .populate('tracks')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: playlists.length,
      data: playlists,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user's playlists
// @route   GET /api/playlists/my
// @access  Private
const getMyPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ owner: req.user._id })
      .populate('tracks')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: playlists.length,
      data: playlists,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single playlist
// @route   GET /api/playlists/:id
// @access  Public
const getPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('tracks');

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Check if playlist is private and user is not the owner
    if (!playlist.isPublic && (!req.user || playlist.owner._id.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized to view this playlist' });
    }

    res.json({
      success: true,
      data: playlist,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create playlist
// @route   POST /api/playlists
// @access  Private
const createPlaylist = async (req, res) => {
  try {
    const { name, description, isPublic, coverUrl } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Please provide a playlist name' });
    }

    const playlist = await Playlist.create({
      name,
      description: description || '',
      owner: req.user._id,
      isPublic: isPublic || false,
      coverUrl: coverUrl || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop',
      tracks: [],
    });

    // Add playlist to user's playlists
    await User.findByIdAndUpdate(req.user._id, {
      $push: { playlists: playlist._id },
    });

    res.status(201).json({
      success: true,
      data: playlist,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update playlist
// @route   PUT /api/playlists/:id
// @access  Private
const updatePlaylist = async (req, res) => {
  try {
    let playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Check if user is the owner
    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this playlist' });
    }

    playlist = await Playlist.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('tracks');

    res.json({
      success: true,
      data: playlist,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete playlist
// @route   DELETE /api/playlists/:id
// @access  Private
const deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Check if user is the owner
    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this playlist' });
    }

    await playlist.deleteOne();

    // Remove playlist from user's playlists
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { playlists: playlist._id },
    });

    res.json({
      success: true,
      message: 'Playlist deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add track to playlist
// @route   PUT /api/playlists/:id/tracks/:trackId
// @access  Private
const addTrackToPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Check if user is the owner
    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this playlist' });
    }

    // Check if track already exists in playlist
    if (playlist.tracks.includes(req.params.trackId)) {
      return res.status(400).json({ message: 'Track already in playlist' });
    }

    playlist.tracks.push(req.params.trackId);
    await playlist.save();

    await playlist.populate('tracks');

    res.json({
      success: true,
      data: playlist,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Remove track from playlist
// @route   DELETE /api/playlists/:id/tracks/:trackId
// @access  Private
const removeTrackFromPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    // Check if user is the owner
    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this playlist' });
    }

    playlist.tracks = playlist.tracks.filter(
      trackId => trackId.toString() !== req.params.trackId
    );

    await playlist.save();
    await playlist.populate('tracks');

    res.json({
      success: true,
      data: playlist,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllPlaylists,
  getMyPlaylists,
  getPlaylist,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  addTrackToPlaylist,
  removeTrackFromPlaylist,
};