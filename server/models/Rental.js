const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
  // References
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  bicycle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bicycle',
    required: [true, 'Bicycle is required']
  },
  
  // Rental Details
  rentalNumber: {
    type: String,
    unique: true,
    required: true
  },
  
  // Timing
  startTime: {
    type: Date,
    required: [true, 'Start time is required'],
    default: Date.now
  },
  endTime: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value > this.startTime;
      },
      message: 'End time must be after start time'
    }
  },
  plannedDuration: {
    type: Number, // in minutes
    required: [true, 'Planned duration is required'],
    min: [15, 'Minimum rental duration is 15 minutes']
  },
  actualDuration: {
    type: Number, // in minutes
    default: 0
  },
  
  // Location Information
  startLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'US' }
    }
  },
  endLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: [Number], // [longitude, latitude]
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'US' }
    }
  },
  
  // Route Information
  route: {
    totalDistance: { type: Number, default: 0 }, // in kilometers
    waypoints: [{
      coordinates: [Number], // [longitude, latitude]
      timestamp: { type: Date, default: Date.now },
      batteryLevel: Number,
      speed: Number // in km/h
    }],
    maxSpeed: { type: Number, default: 0 }, // in km/h
    averageSpeed: { type: Number, default: 0 } // in km/h
  },
  
  // Status
  status: {
    type: String,
    enum: ['reserved', 'active', 'paused', 'completed', 'cancelled', 'overdue'],
    default: 'reserved'
  },
  
  // Pricing and Payment
  pricing: {
    baseRate: { type: Number, required: true }, // per minute in cents
    hourlyRate: { type: Number, required: true }, // per hour in cents
    dailyRate: { type: Number, required: true }, // per day in cents
    deposit: { type: Number, required: true }, // security deposit in cents
    
    // Calculated costs
    baseCost: { type: Number, default: 0 }, // in cents
    overtimeCost: { type: Number, default: 0 }, // in cents
    damageCost: { type: Number, default: 0 }, // in cents
    cleaningCost: { type: Number, default: 0 }, // in cents
    totalCost: { type: Number, default: 0 }, // in cents
    
    // Discounts
    discountApplied: {
      type: { type: String, enum: ['percentage', 'fixed'] },
      value: Number,
      reason: String,
      amount: { type: Number, default: 0 } // discount amount in cents
    }
  },
  
  // Payment Information
  payment: {
    stripePaymentIntentId: String,
    stripeChargeId: String,
    paymentMethod: String, // card ending, etc.
    paidAt: Date,
    refundId: String,
    refundAmount: { type: Number, default: 0 }, // in cents
    refundedAt: Date
  },
  
  // Battery Information
  battery: {
    startLevel: { type: Number, required: true, min: 0, max: 100 },
    endLevel: { type: Number, min: 0, max: 100 },
    consumedPercentage: { type: Number, default: 0 }
  },
  
  // Issues and Feedback
  issues: [{
    type: { 
      type: String, 
      enum: ['mechanical', 'battery', 'damage', 'theft', 'accident', 'other'],
      required: true 
    },
    description: { type: String, required: true },
    reportedAt: { type: Date, default: Date.now },
    severity: { 
      type: String, 
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium' 
    },
    resolved: { type: Boolean, default: false },
    resolution: String,
    cost: { type: Number, default: 0 } // repair cost in cents
  }],
  
  // User Feedback
  feedback: {
    rating: { 
      type: Number, 
      min: 1, 
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be an integer between 1 and 5'
      }
    },
    comment: String,
    submittedAt: Date,
    
    // Detailed ratings
    bicycleCondition: { type: Number, min: 1, max: 5 },
    batteryPerformance: { type: Number, min: 1, max: 5 },
    easeOfUse: { type: Number, min: 1, max: 5 },
    overallExperience: { type: Number, min: 1, max: 5 }
  },
  
  // Extensions
  extensions: [{
    requestedAt: { type: Date, default: Date.now },
    additionalMinutes: { type: Number, required: true },
    approved: { type: Boolean, default: false },
    approvedAt: Date,
    cost: { type: Number, required: true } // additional cost in cents
  }],
  
  // Cancellation
  cancellation: {
    cancelledAt: Date,
    reason: String,
    cancelledBy: { 
      type: String, 
      enum: ['user', 'admin', 'system'],
      default: 'user' 
    },
    refundAmount: { type: Number, default: 0 } // in cents
  },
  
  // Metadata
  metadata: {
    userAgent: String,
    ipAddress: String,
    appVersion: String,
    platform: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
rentalSchema.index({ user: 1, createdAt: -1 });
rentalSchema.index({ bicycle: 1, createdAt: -1 });
rentalSchema.index({ status: 1 });
rentalSchema.index({ rentalNumber: 1 });
rentalSchema.index({ startTime: 1, endTime: 1 });
rentalSchema.index({ 'startLocation.coordinates': '2dsphere' });
rentalSchema.index({ 'endLocation.coordinates': '2dsphere' });

// Virtual for duration in minutes
rentalSchema.virtual('durationMinutes').get(function() {
  if (!this.endTime) return 0;
  return Math.ceil((this.endTime - this.startTime) / (1000 * 60));
});

// Virtual for is overdue
rentalSchema.virtual('isOverdue').get(function() {
  if (this.status === 'completed' || this.status === 'cancelled') return false;
  const plannedEndTime = new Date(this.startTime.getTime() + (this.plannedDuration * 60 * 1000));
  return new Date() > plannedEndTime;
});

// Virtual for overtime minutes
rentalSchema.virtual('overtimeMinutes').get(function() {
  if (!this.endTime) return 0;
  const actualMinutes = this.durationMinutes;
  return Math.max(0, actualMinutes - this.plannedDuration);
});

// Pre-save middleware to generate rental number
rentalSchema.pre('save', async function(next) {
  if (this.isNew && !this.rentalNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Find the last rental number for today
    const lastRental = await this.constructor.findOne({
      rentalNumber: new RegExp(`^R${year}${month}${day}`)
    }).sort({ rentalNumber: -1 });
    
    let sequence = 1;
    if (lastRental) {
      const lastSequence = parseInt(lastRental.rentalNumber.slice(-4));
      sequence = lastSequence + 1;
    }
    
    this.rentalNumber = `R${year}${month}${day}${sequence.toString().padStart(4, '0')}`;
  }
  
  // Calculate actual duration if rental is completed
  if (this.endTime && this.startTime) {
    this.actualDuration = Math.ceil((this.endTime - this.startTime) / (1000 * 60));
  }
  
  // Calculate battery consumption
  if (this.battery.startLevel && this.battery.endLevel) {
    this.battery.consumedPercentage = this.battery.startLevel - this.battery.endLevel;
  }
  
  next();
});

// Method to calculate total cost
rentalSchema.methods.calculateCost = function() {
  const duration = this.actualDuration || this.plannedDuration;
  let baseCost = 0;
  
  // Calculate base cost based on duration
  if (duration <= 60) {
    // Use per-minute rate for first hour
    baseCost = duration * this.pricing.baseRate;
  } else if (duration <= 1440) { // 24 hours
    // Use hourly rate
    const hours = Math.ceil(duration / 60);
    baseCost = hours * this.pricing.hourlyRate;
  } else {
    // Use daily rate
    const days = Math.ceil(duration / 1440);
    baseCost = days * this.pricing.dailyRate;
  }
  
  // Add overtime cost
  const overtimeCost = this.overtimeMinutes * this.pricing.baseRate * 1.5; // 1.5x rate for overtime
  
  // Calculate total before discount
  let total = baseCost + overtimeCost + this.pricing.damageCost + this.pricing.cleaningCost;
  
  // Apply discount if any
  if (this.pricing.discountApplied) {
    if (this.pricing.discountApplied.type === 'percentage') {
      this.pricing.discountApplied.amount = Math.floor(total * this.pricing.discountApplied.value / 100);
    } else {
      this.pricing.discountApplied.amount = this.pricing.discountApplied.value;
    }
    total -= this.pricing.discountApplied.amount;
  }
  
  // Update pricing fields
  this.pricing.baseCost = baseCost;
  this.pricing.overtimeCost = overtimeCost;
  this.pricing.totalCost = Math.max(0, total);
  
  return this.pricing.totalCost;
};

// Method to extend rental
rentalSchema.methods.extendRental = function(additionalMinutes, cost) {
  this.extensions.push({
    additionalMinutes,
    cost,
    approved: true,
    approvedAt: new Date()
  });
  
  this.plannedDuration += additionalMinutes;
  return this.save();
};

// Method to complete rental
rentalSchema.methods.completeRental = function(endLocation, batteryLevel) {
  this.endTime = new Date();
  this.endLocation = endLocation;
  this.battery.endLevel = batteryLevel;
  this.status = 'completed';
  
  // Calculate final cost
  this.calculateCost();
  
  return this.save();
};

module.exports = mongoose.model('Rental', rentalSchema);
