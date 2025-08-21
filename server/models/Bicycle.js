const mongoose = require('mongoose');

const bicycleSchema = new mongoose.Schema({
  // Basic Information
  model: {
    type: String,
    required: [true, 'Bicycle model is required'],
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Bicycle brand is required'],
    trim: true
  },
  serialNumber: {
    type: String,
    required: [true, 'Serial number is required'],
    unique: true,
    trim: true
  },
  qrCode: {
    type: String,
    required: [true, 'QR code is required'],
    unique: true
  },
  
  // Physical Specifications
  specifications: {
    batteryCapacity: { type: Number, required: true }, // in Wh
    maxRange: { type: Number, required: true }, // in kilometers
    maxSpeed: { type: Number, required: true }, // in km/h
    weight: { type: Number, required: true }, // in kg
    frameSize: { type: String, enum: ['XS', 'S', 'M', 'L', 'XL'], required: true },
    color: { type: String, required: true },
    wheelSize: { type: Number, required: true }, // in inches
    gearCount: { type: Number, default: 7 }
  },
  
  // Current Status
  status: {
    type: String,
    enum: ['available', 'rented', 'maintenance', 'charging', 'damaged', 'retired'],
    default: 'available'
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
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'US' }
  },
  
  // Battery Information
  battery: {
    currentLevel: { 
      type: Number, 
      required: true, 
      min: 0, 
      max: 100,
      default: 100 
    }, // percentage
    lastCharged: { type: Date, default: Date.now },
    cycleCount: { type: Number, default: 0 },
    health: { 
      type: Number, 
      min: 0, 
      max: 100,
      default: 100 
    }, // percentage
    estimatedRange: Number // in kilometers based on current battery level
  },
  
  // Maintenance Information
  maintenance: {
    lastService: Date,
    nextService: Date,
    serviceHistory: [{
      date: { type: Date, required: true },
      type: { 
        type: String, 
        enum: ['routine', 'repair', 'battery', 'tire', 'brake', 'other'],
        required: true 
      },
      description: String,
      cost: Number, // in cents
      technician: String,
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
  
  // Usage Statistics
  statistics: {
    totalDistance: { type: Number, default: 0 }, // in kilometers
    totalRentals: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 }, // in cents
    averageRentalDuration: { type: Number, default: 0 }, // in minutes
    lastRented: Date
  },
  
  // Pricing
  pricing: {
    baseRate: { type: Number, required: true }, // per minute in cents
    hourlyRate: { type: Number, required: true }, // per hour in cents
    dailyRate: { type: Number, required: true }, // per day in cents
    deposit: { type: Number, required: true } // security deposit in cents
  },
  
  // Images
  images: [{
    url: { type: String, required: true },
    description: String,
    isPrimary: { type: Boolean, default: false }
  }],
  
  // Operational Information
  isActive: { type: Boolean, default: true },
  purchaseDate: { type: Date, required: true },
  warrantyExpiry: Date,
  
  // Current Rental (if any)
  currentRental: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Rental',
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Geospatial index for location-based queries
bicycleSchema.index({ location: '2dsphere' });

// Compound indexes for common queries
bicycleSchema.index({ status: 1, isActive: 1 });
bicycleSchema.index({ 'battery.currentLevel': 1, status: 1 });
bicycleSchema.index({ qrCode: 1 });
bicycleSchema.index({ serialNumber: 1 });

// Virtual for battery status
bicycleSchema.virtual('batteryStatus').get(function() {
  const level = this.battery.currentLevel;
  if (level >= 80) return 'excellent';
  if (level >= 60) return 'good';
  if (level >= 40) return 'fair';
  if (level >= 20) return 'low';
  return 'critical';
});

// Virtual for availability
bicycleSchema.virtual('isAvailable').get(function() {
  return this.status === 'available' && 
         this.isActive && 
         this.battery.currentLevel >= 20;
});

// Virtual for needs maintenance
bicycleSchema.virtual('needsMaintenance').get(function() {
  if (!this.maintenance.nextService) return false;
  return this.maintenance.nextService <= new Date();
});

// Method to update location
bicycleSchema.methods.updateLocation = function(longitude, latitude, address = null) {
  this.location.coordinates = [longitude, latitude];
  if (address) {
    this.address = address;
  }
  return this.save();
};

// Method to update battery level
bicycleSchema.methods.updateBattery = function(level) {
  this.battery.currentLevel = Math.max(0, Math.min(100, level));
  this.battery.estimatedRange = (level / 100) * this.specifications.maxRange;
  return this.save();
};

// Method to report issue
bicycleSchema.methods.reportIssue = function(userId, description, severity = 'medium') {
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
bicycleSchema.methods.distanceFrom = function(longitude, latitude) {
  const [bikeLng, bikeLat] = this.location.coordinates;
  const R = 6371; // Earth's radius in kilometers
  
  const dLat = (latitude - bikeLat) * Math.PI / 180;
  const dLng = (longitude - bikeLng) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(bikeLat * Math.PI / 180) * Math.cos(latitude * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
};

// Pre-save middleware
bicycleSchema.pre('save', function(next) {
  // Update estimated range based on battery level
  if (this.isModified('battery.currentLevel')) {
    this.battery.estimatedRange = (this.battery.currentLevel / 100) * this.specifications.maxRange;
  }
  
  // Set next service date if not set
  if (!this.maintenance.nextService && this.purchaseDate) {
    this.maintenance.nextService = new Date(this.purchaseDate.getTime() + (90 * 24 * 60 * 60 * 1000)); // 90 days
  }
  
  next();
});

module.exports = mongoose.model('Bicycle', bicycleSchema);
