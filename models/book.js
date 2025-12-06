const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    status: {
      type: String,
      enum: ['Owned', 'Wishlist', 'Reading', 'Finished'],
      default: 'Owned',
    },
    year: { type: Number },
    pages: { type: Number },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Book', bookSchema);
