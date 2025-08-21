const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  // References
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  rental: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Rental',
    required: [true, 'Rental is required']
  },
  
  // Payment Identification
  paymentNumber: {
    type: String,
    unique: true,
    required: true
  },
  
  // Stripe Integration
  stripe: {
    paymentIntentId: { type: String, required: true, unique: true },
    chargeId: String,
    paymentMethodId: String,
    customerId: String,
    clientSecret: String
  },
  
  // Payment Details
  amount: {
    subtotal: { type: Number, required: true }, // in cents
    tax: { type: Number, default: 0 }, // in cents
    fees: { type: Number, default: 0 }, // processing fees in cents
    discount: { type: Number, default: 0 }, // discount amount in cents
    total: { type: Number, required: true } // final amount in cents
  },
  
  currency: {
    type: String,
    required: true,
    default: 'USD',
    uppercase: true
  },
  
  // Payment Method Information
  paymentMethod: {
    type: { 
      type: String, 
      enum: ['card', 'bank_account', 'digital_wallet'],
      required: true 
    },
    brand: String, // visa, mastercard, etc.
    last4: String,
    expiryMonth: Number,
    expiryYear: Number,
    fingerprint: String,
    country: String
  },
  
  // Payment Status
  status: {
    type: String,
    enum: [
      'pending',           // Payment intent created
      'requires_action',   // Requires 3D Secure or similar
      'processing',        // Being processed
      'succeeded',         // Successfully charged
      'failed',           // Payment failed
      'cancelled',        // Cancelled before completion
      'partially_refunded', // Partially refunded
      'fully_refunded'    // Fully refunded
    ],
    default: 'pending'
  },
  
  // Timing
  createdAt: { type: Date, default: Date.now },
  authorizedAt: Date,
  capturedAt: Date,
  failedAt: Date,
  cancelledAt: Date,
  
  // Breakdown of charges
  breakdown: {
    rentalCost: { type: Number, required: true }, // base rental cost
    overtimeCost: { type: Number, default: 0 },   // overtime charges
    damageCost: { type: Number, default: 0 },     // damage charges
    cleaningCost: { type: Number, default: 0 },   // cleaning charges
    deposit: { type: Number, required: true },     // security deposit
    depositRefunded: { type: Number, default: 0 } // refunded deposit amount
  },
  
  // Refund Information
  refunds: [{
    refundId: { type: String, required: true },
    amount: { type: Number, required: true }, // in cents
    reason: { 
      type: String, 
      enum: ['requested_by_customer', 'duplicate', 'fraudulent', 'subscription_canceled', 'other'],
      required: true 
    },
    description: String,
    status: { 
      type: String, 
      enum: ['pending', 'succeeded', 'failed', 'cancelled'],
      default: 'pending' 
    },
    createdAt: { type: Date, default: Date.now },
    processedAt: Date,
    metadata: mongoose.Schema.Types.Mixed
  }],
  
  // Dispute Information
  disputes: [{
    disputeId: { type: String, required: true },
    amount: { type: Number, required: true }, // disputed amount in cents
    reason: { 
      type: String, 
      enum: ['duplicate', 'fraudulent', 'subscription_canceled', 'product_unacceptable', 'product_not_received', 'unrecognized', 'credit_not_processed', 'general', 'incorrect_account_details', 'insufficient_funds', 'product_not_received', 'product_unacceptable', 'subscription_canceled', 'unrecognized'],
      required: true 
    },
    status: { 
      type: String, 
      enum: ['warning_needs_response', 'warning_under_review', 'warning_closed', 'needs_response', 'under_review', 'charge_refunded', 'won', 'lost'],
      required: true 
    },
    evidence: {
      customerCommunication: String,
      receipt: String,
      shippingDocumentation: String,
      uncategorizedFile: String,
      uncategorizedText: String
    },
    createdAt: { type: Date, default: Date.now },
    dueBy: Date,
    resolvedAt: Date
  }],
  
  // Failure Information
  failure: {
    code: String,
    message: String,
    declineCode: String,
    networkStatus: String,
    reason: String,
    type: String
  },
  
  // Receipt Information
  receipt: {
    receiptNumber: String,
    receiptUrl: String,
    emailSent: { type: Boolean, default: false },
    emailSentAt: Date
  },
  
  // Metadata and Tracking
  metadata: {
    userAgent: String,
    ipAddress: String,
    riskScore: Number,
    fraudDetection: {
      score: Number,
      outcome: { type: String, enum: ['approved', 'declined', 'manual_review'] },
      rules: [String]
    }
  },
  
  // Webhook Events
  webhookEvents: [{
    eventId: { type: String, required: true },
    eventType: { type: String, required: true },
    processedAt: { type: Date, default: Date.now },
    data: mongoose.Schema.Types.Mixed
  }],
  
  // Notes and Comments
  notes: [{
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    isInternal: { type: Boolean, default: true }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ rental: 1 });
paymentSchema.index({ 'stripe.paymentIntentId': 1 });
paymentSchema.index({ 'stripe.chargeId': 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ paymentNumber: 1 });
paymentSchema.index({ createdAt: -1 });

// Virtual for total refunded amount
paymentSchema.virtual('totalRefunded').get(function() {
  return this.refunds.reduce((total, refund) => {
    return refund.status === 'succeeded' ? total + refund.amount : total;
  }, 0);
});

// Virtual for net amount (total - refunds)
paymentSchema.virtual('netAmount').get(function() {
  return this.amount.total - this.totalRefunded;
});

// Virtual for is disputed
paymentSchema.virtual('isDisputed').get(function() {
  return this.disputes.length > 0 && 
         this.disputes.some(dispute => ['needs_response', 'under_review'].includes(dispute.status));
});

// Virtual for payment age in days
paymentSchema.virtual('ageInDays').get(function() {
  return Math.floor((new Date() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Pre-save middleware to generate payment number
paymentSchema.pre('save', async function(next) {
  if (this.isNew && !this.paymentNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Find the last payment number for today
    const lastPayment = await this.constructor.findOne({
      paymentNumber: new RegExp(`^PAY${year}${month}${day}`)
    }).sort({ paymentNumber: -1 });
    
    let sequence = 1;
    if (lastPayment) {
      const lastSequence = parseInt(lastPayment.paymentNumber.slice(-4));
      sequence = lastSequence + 1;
    }
    
    this.paymentNumber = `PAY${year}${month}${day}${sequence.toString().padStart(4, '0')}`;
  }
  
  next();
});

// Method to add refund
paymentSchema.methods.addRefund = function(refundData) {
  this.refunds.push(refundData);
  
  // Update status based on refund amount
  const totalRefunded = this.totalRefunded + refundData.amount;
  if (totalRefunded >= this.amount.total) {
    this.status = 'fully_refunded';
  } else if (totalRefunded > 0) {
    this.status = 'partially_refunded';
  }
  
  return this.save();
};

// Method to add dispute
paymentSchema.methods.addDispute = function(disputeData) {
  this.disputes.push(disputeData);
  return this.save();
};

// Method to mark as succeeded
paymentSchema.methods.markSucceeded = function(chargeId, capturedAt = new Date()) {
  this.status = 'succeeded';
  this.stripe.chargeId = chargeId;
  this.capturedAt = capturedAt;
  return this.save();
};

// Method to mark as failed
paymentSchema.methods.markFailed = function(failureData) {
  this.status = 'failed';
  this.failedAt = new Date();
  this.failure = failureData;
  return this.save();
};

// Method to add webhook event
paymentSchema.methods.addWebhookEvent = function(eventId, eventType, data) {
  this.webhookEvents.push({
    eventId,
    eventType,
    data
  });
  return this.save();
};

// Method to calculate fees (can be overridden based on payment processor)
paymentSchema.methods.calculateFees = function() {
  // Stripe fees: 2.9% + 30¢ for cards
  const percentageFee = Math.round(this.amount.subtotal * 0.029);
  const fixedFee = 30; // 30 cents
  this.amount.fees = percentageFee + fixedFee;
  return this.amount.fees;
};

// Static method to find payments by date range
paymentSchema.statics.findByDateRange = function(startDate, endDate, status = null) {
  const query = {
    createdAt: {
      $gte: startDate,
      $lte: endDate
    }
  };
  
  if (status) {
    query.status = status;
  }
  
  return this.find(query).populate('user rental');
};

// Static method to get payment statistics
paymentSchema.statics.getStatistics = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount.total' },
        averageAmount: { $avg: '$amount.total' }
      }
    }
  ]);
};

module.exports = mongoose.model('Payment', paymentSchema);
