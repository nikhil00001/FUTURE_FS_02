const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, _id: true }
);

const LeadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email is invalid'],
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    message: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    source: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Website Contact Form',
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'converted'],
      default: 'new',
      index: true,
    },
    notes: {
      type: [NoteSchema],
      default: [],
    },
  },
  { timestamps: true }
);

LeadSchema.index({ name: 'text', email: 'text' });

module.exports = mongoose.model('Lead', LeadSchema);
