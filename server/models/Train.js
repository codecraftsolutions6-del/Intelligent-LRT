const mongoose = require('mongoose');

const trainSchema = new mongoose.Schema({
  trainName: {
    type: String,
    required: true,
    trim: true
  },
  trainNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  assignedDriver: {
    // We'll store the ObjectId of the admin user assigned as driver
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' 
  },
  status: {
    type: String,
    enum: ['On Time', 'Delayed', 'Cancelled'],
    default: 'On Time'
  },
  capacity: {
    type: Number,
    required: true
  },
  // Real-time location tracking
  currentLocation: {
    stationName: {
      type: String,
      default: null
    },
    coordinates: {
      latitude: {
        type: Number,
        default: null
      },
      longitude: {
        type: Number,
        default: null
      }
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  // Route information
  routeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    default: null
  },
  // Movement status
  isMoving: {
    type: Boolean,
    default: false
  },
  speed: {
    type: Number,
    default: 0 // km/h
  }
}, { timestamps: true });

const Train = mongoose.model('Train', trainSchema);

module.exports = Train;
