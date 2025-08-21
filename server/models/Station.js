const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Station name is required'],
    trim: true,
    maxlength: [100, 'Station name cannot exceed 100 characters']
  },
  stationId: {
    type: String,
    required: [true, 'Station ID is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  
  // Location Information
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
      validate: {
        validator: function(coords) {
          return coords.length === 2 && 
                 coords[0] >= -180 && coords[0] <= 180 && // longitude
                 coords[1] >= -90 && coords[1] <= 90;    // latitude
        },
        message: 'Invalid coordinates'
      }
    }
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true, default: 'US' }
  },
  
  // Station Specifications
  capacity: {
    total: { type: Number, required: true, min: 1 },
    bicycles: { type: Number, default: 0, min: 0 },
    available: { type: Number, default: 0, min: 0 }
  },
  
  // Station Type and Features
  type: {
    type: String,
    enum: ['standard', 'charging', 'maintenance', 'premium'],
    default: 'standard'
  },
  features: [{
    type: String,
    enum: [
      'charging_stations',
      'covered_parking',
      'security_cameras',
      'lighting',
      'maintenance_tools',
      'air_pump',
      'repair_station',
      'payment_kiosk',
      'wifi',
      'restroom_nearby',
      'food_nearby',
      'transit_connection'
    ]
  }],
  
  // Charging Infrastructure (for electric stations)
  charging: {
    hasCharging: { type: Boolean, default: false },
    chargingPorts: { type: Number, default: 0 },
    availablePorts: { type: Number, default: 0 },
    chargingSpeed: { type: String, enum: ['slow', 'fast', 'rapid'] },
    powerOutput: Number, // in watts
    connectorTypes: [String]
  },
  
  // Operating Information
  operatingHours: {
    monday: { open: String, close: String, is24Hours: { type: Boolean, default: false } },
    tuesday: { open: String, close: String, is24Hours: { type: Boolean, default: false } },
    wednesday: { open: String, close: String, is24Hours: { type: Boolean, default: false } },
    thursday: { open: String, close: String, is24Hours: { type: Boolean, default: false } },
    friday: { open: String, close: String, is24Hours: { type: Boolean, default: false } },
    saturday: { open: String, close: String, is24Hours: { type: Boolean, default: false } },
    sunday: { open: String, close: String, is24Hours: { type: Boolean, default: false } }
  },
  
  // Status and Availability
  status: {
    type: String,
    enum: ['active', 'maintenance', 'temporarily_closed', 'permanently_closed'],
    default: 'active'
  },
  isActive: { type: Boolean, default: true },
  
  // Maintenance Information
  maintenance: {
    lastInspection: Date,
    nextInspection: Date,
    maintenanceHistory: [{
      date: { type: Date, required: true },
      type: { 
        type: String, 
        enum: ['routine', 'repair', 'cleaning', 'upgrade', 'emergency'],
        required: true 
      },
      description: String,
      technician: String,
      duration: Number, // in minutes
      cost: Number, // in cents
      partsReplaced: [String]
    }],
    issues: [{
      reportedAt: { type: Date, default: Date.now },
      reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      description: { type: String, required: true },
      severity: { 
        type: String, 
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'medium' 
      },
      status: { 
        type: String, 
        enum: ['open', 'in_progress', 'resolved'],
        default: 'open' 
      },
      resolvedAt: Date,
      resolution: String
    }]
  },
  
  // Statistics
  statistics: {
    totalPickups: { type: Number, default: 0 },
    totalDropoffs: { type: Number, default: 0 },
    averageOccupancy: { type: Number, default: 0 }, // percentage
    peakHours: [{
      hour: { type: Number, min: 0, max: 23 },
      averageOccupancy: Number
    }],
    popularDestinations: [{
      stationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Station' },
      tripCount: Number
    }]
  },
  
  // Pricing (if different from standard)
  customPricing: {
    hasCustomPricing: { type: Boolean, default: false },
    baseRate: Number, // per minute in cents
    hourlyRate: Number, // per hour in cents
    dailyRate: Number, // per day in cents
    deposit: Number // security deposit in cents
  },
  
  // Images and Media
  images: [{
    url: { type: String, required: true },
    description: String,
    isPrimary: { type: Boolean, default: false },
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  // Contact and Management
  contact: {
    phone: String,
    email: String,
    emergencyContact: String
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Weather and Environmental
  weatherImpact: {
    affectedByWeather: { type: Boolean, default: true },
    closedInBadWeather: { type: Boolean, default: false },
    weatherConditions: [{ 
      type: String, 
      enum: ['rain', 'snow', 'ice', 'extreme_heat', 'extreme_cold', 'high_wind'] 
    }]
  },
  
  // Integration Data
  externalIds: {
    googlePlaceId: String,
    foursquareId: String,
    transitStopId: String
  },
  
  // Notifications and Alerts
  alerts: [{
    type: { 
      type: String, 
      enum: ['maintenance', 'capacity', 'security', 'weather', 'system'],
      required: true 
    },
    message: { type: String, required: true },
    severity: { 
      type: String, 
      enum: ['info', 'warning', 'error', 'critical'],
      default: 'info' 
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    resolvedAt: Date
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Geospatial index for location-based queries
stationSchema.index({ location: '2dsphere' });

// Compound indexes for common queries
stationSchema.index({ status: 1, isActive: 1 });
stationSchema.index({ stationId: 1 });
stationSchema.index({ 'capacity.available': 1, status: 1 });

// Virtual for occupancy percentage
stationSchema.virtual('occupancyPercentage').get(function() {
  if (this.capacity.total === 0) return 0;
  return Math.round((this.capacity.bicycles / this.capacity.total) * 100);
});

// Virtual for availability percentage
stationSchema.virtual('availabilityPercentage').get(function() {
  if (this.capacity.total === 0) return 0;
  return Math.round((this.capacity.available / this.capacity.total) * 100);
});

// Virtual for is full
stationSchema.virtual('isFull').get(function() {
  return this.capacity.bicycles >= this.capacity.total;
});

// Virtual for is empty
stationSchema.virtual('isEmpty').get(function() {
  return this.capacity.bicycles === 0;
});

// Virtual for needs attention (maintenance or capacity issues)
stationSchema.virtual('needsAttention').get(function() {
  return this.maintenance.issues.some(issue => issue.status === 'open' && issue.severity === 'critical') ||
         this.occupancyPercentage > 90 ||
         this.occupancyPercentage < 10;
});

// Method to update capacity
stationSchema.methods.updateCapacity = function(bicycleCount, availableCount) {
  this.capacity.bicycles = Math.max(0, Math.min(this.capacity.total, bicycleCount));
  this.capacity.available = Math.max(0, Math.min(this.capacity.bicycles, availableCount));
  return this.save();
};

// Method to add bicycle
stationSchema.methods.addBicycle = function() {
  if (this.capacity.bicycles < this.capacity.total) {
    this.capacity.bicycles += 1;
    this.capacity.available += 1;
    this.statistics.totalDropoffs += 1;
    return this.save();
  }
  throw new Error('Station is at full capacity');
};

// Method to remove bicycle
stationSchema.methods.removeBicycle = function() {
  if (this.capacity.bicycles > 0) {
    this.capacity.bicycles -= 1;
    if (this.capacity.available > 0) {
      this.capacity.available -= 1;
    }
    this.statistics.totalPickups += 1;
    return this.save();
  }
  throw new Error('No bicycles available at station');
};

// Method to report issue
stationSchema.methods.reportIssue = function(userId, description, severity = 'medium') {
  this.maintenance.issues.push({
    reportedBy: userId,
    description,
    severity
  });
  
  // If critical issue, set status to maintenance
  if (severity === 'critical') {
    this.status = 'maintenance';
  }
  
  return this.save();
};

// Method to calculate distance from a point
stationSchema.methods.distanceFrom = function(longitude, latitude) {
  const [stationLng, stationLat] = this.location.coordinates;
  const R = 6371; // Earth's radius in kilometers
  
  const dLat = (latitude - stationLat) * Math.PI / 180;
  const dLng = (longitude - stationLng) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(stationLat * Math.PI / 180) * Math.cos(latitude * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
};

// Method to check if station is open at given time
stationSchema.methods.isOpenAt = function(dateTime = new Date()) {
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayName = dayNames[dateTime.getDay()];
  const daySchedule = this.operatingHours[dayName];
  
  if (!daySchedule || daySchedule.is24Hours) {
    return true;
  }
  
  if (!daySchedule.open || !daySchedule.close) {
    return false;
  }
  
  const currentTime = dateTime.getHours() * 60 + dateTime.getMinutes();
  const [openHour, openMin] = daySchedule.open.split(':').map(Number);
  const [closeHour, closeMin] = daySchedule.close.split(':').map(Number);
  const openTime = openHour * 60 + openMin;
  const closeTime = closeHour * 60 + closeMin;
  
  return currentTime >= openTime && currentTime <= closeTime;
};

// Static method to find nearby stations
stationSchema.statics.findNearby = function(longitude, latitude, maxDistance = 5000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance // in meters
      }
    },
    status: 'active',
    isActive: true
  });
};

// Static method to find stations with available bicycles
stationSchema.statics.findWithAvailableBicycles = function(longitude, latitude, maxDistance = 5000) {
  return this.findNearby(longitude, latitude, maxDistance).where('capacity.available').gt(0);
};

// Static method to find stations with available space
stationSchema.statics.findWithAvailableSpace = function(longitude, latitude, maxDistance = 5000) {
  return this.findNearby(longitude, latitude, maxDistance).where({
    $expr: { $lt: ['$capacity.bicycles', '$capacity.total'] }
  });
};

module.exports = mongoose.model('Station', stationSchema);
