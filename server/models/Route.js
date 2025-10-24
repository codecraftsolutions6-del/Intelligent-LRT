const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  trainCode: {
    type: String,
    required: true,
    unique: true,
  },
  trainType: {
    type: String,
    required: true,
    enum: ['I', 'E', 'S'], // Intercity, Express, Slow
  },
  from: {
    type: String,
    required: true,
  },
  to: {
    type: String,
    required: true,
  },
  departureTime: {
    type: String, // e.g., '07:30 AM'
    required: true,
  },
  stops: [{
    type: String, // Array of station names
    required: true,
  }],
  period: {
    type: String, // e.g., 'Morning Office Hours'
  },
}, { timestamps: true });

const Route = mongoose.model('Route', routeSchema);

module.exports = Route;
