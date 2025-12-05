const mongoose = require('mongoose');

const trackSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a track title'],
    trim: true,
  },
  artist: {
    type: String,
    required: [true, 'Please add an artist name'],
    trim: true,
  },
  album: {
    type: String,
    default: 'Unknown Album',
    trim: true,
  },
  duration: {
    type: Number,
    required: [true, 'Please add track duration'],
  },
  audioUrl: {
    type: String,
    required: [true, 'Please add audio URL'],
  },
  coverUrl: {
    type: String,
    default: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop',
  },
  publicId: {
    type: String, // Cloudinary public ID for deletion
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  plays: {
    type: Number,
    default: 0,
  },
  likes: {
    type: Number,
    default: 0,
  },
  genre: {
    type: String,
    default: 'Unknown',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for search
trackSchema.index({ title: 'text', artist: 'text', album: 'text' });

module.exports = mongoose.model('Track', trackSchema);