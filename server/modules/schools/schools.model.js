const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  udiseCode: {
    type: String,
    required: [true, 'UDISE code is required'],
    unique: true,
    trim: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'School name is required'],
    trim: true
  },
  category: {
    type: String,
    trim: true,
    default: 'Primary'
  },
  management: {
    type: String,
    trim: true,
    default: 'Government'
  },
  schoolType: { type: String, trim: true },
  schoolStatus: { type: String, trim: true, default: 'Operational' },
  locationType: { type: String, trim: true },
  address: { type: String, trim: true },
  pincode: { type: String, trim: true },

  // Optional coordinates (real UDISE+ data may not have lat/lng)
  latitude: { type: Number },
  longitude: { type: Number },

  // Nested geographic hierarchy for drill-down filtering
  geo: {
    state: { type: String, required: true, trim: true, uppercase: true },
    district: { type: String, trim: true, uppercase: true },
    block: { type: String, trim: true },
    village: { type: String, trim: true }
  },

  // Statistics
  totalStudents: { type: Number, default: 0 },
  totalTeachers: { type: Number, default: 0 },

  // School facilities
  facilities: {
    library: { type: Boolean, default: false },
    computerLab: { type: Boolean, default: false },
    playground: { type: Boolean, default: false },
    drinkingWater: { type: Boolean, default: true },
    electricity: { type: Boolean, default: false },
    internet: { type: Boolean, default: false },
    toiletBoys: { type: Boolean, default: false },
    toiletGirls: { type: Boolean, default: false },
    ramp: { type: Boolean, default: false },
    kitchen: { type: Boolean, default: false }
  },

  medium: [{ type: String, trim: true }],
  establishedYear: Number,
  cluster: { type: String, trim: true },

  // Contact
  contact: {
    phone: String,
    email: String,
    website: String
  }
}, {
  timestamps: true
});

// --- Indexes ---

// Compound text index for full-text search
schoolSchema.index({ name: 'text', 'geo.district': 'text', 'geo.state': 'text' });

// Compound index for drill-down filtering
schoolSchema.index({ 'geo.state': 1, 'geo.district': 1, 'geo.block': 1 });

// Category and management for analytics queries
schoolSchema.index({ category: 1 });
schoolSchema.index({ management: 1 });

module.exports = mongoose.model('School', schoolSchema);
