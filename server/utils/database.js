const mongoose = require('mongoose');

/**
 * Database utility functions
 */

// Validate MongoDB ObjectId
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Convert string to ObjectId
const toObjectId = (id) => {
  if (!isValidObjectId(id)) {
    throw new Error('Invalid ObjectId format');
  }
  return new mongoose.Types.ObjectId(id);
};

// Pagination helper
const paginate = (query, page = 1, limit = 10, sort = { createdAt: -1 }) => {
  const skip = (page - 1) * limit;
  return query.sort(sort).skip(skip).limit(limit);
};

// Build pagination response
const buildPaginationResponse = async (model, query, page = 1, limit = 10, sort = { createdAt: -1 }) => {
  const skip = (page - 1) * limit;
  
  const [data, total] = await Promise.all([
    query.sort(sort).skip(skip).limit(limit),
    model.countDocuments(query.getQuery())
  ]);

  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    data,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null
    }
  };
};

// Aggregation pipeline for geospatial queries
const buildNearbyQuery = (longitude, latitude, maxDistance = 5000) => {
  return [
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        distanceField: 'distance',
        maxDistance: maxDistance,
        spherical: true
      }
    }
  ];
};

// Build search query with text search and filters
const buildSearchQuery = (searchTerm, filters = {}) => {
  const query = { ...filters };
  
  if (searchTerm) {
    // If the model has text index, use text search
    query.$text = { $search: searchTerm };
  }
  
  return query;
};

// Date range query builder
const buildDateRangeQuery = (field, startDate, endDate) => {
  const query = {};
  
  if (startDate || endDate) {
    query[field] = {};
    
    if (startDate) {
      query[field].$gte = new Date(startDate);
    }
    
    if (endDate) {
      query[field].$lte = new Date(endDate);
    }
  }
  
  return query;
};

// Transaction helper
const withTransaction = async (operations) => {
  const session = await mongoose.startSession();
  
  try {
    session.startTransaction();
    
    const result = await operations(session);
    
    await session.commitTransaction();
    return result;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

// Bulk operations helper
const bulkWrite = async (model, operations, options = {}) => {
  try {
    const result = await model.bulkWrite(operations, {
      ordered: false,
      ...options
    });
    
    return {
      success: true,
      insertedCount: result.insertedCount,
      modifiedCount: result.modifiedCount,
      deletedCount: result.deletedCount,
      upsertedCount: result.upsertedCount
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      writeErrors: error.writeErrors || []
    };
  }
};

// Aggregation helpers
const aggregationHelpers = {
  // Match stage
  match: (conditions) => ({ $match: conditions }),
  
  // Lookup stage (populate)
  lookup: (from, localField, foreignField, as) => ({
    $lookup: { from, localField, foreignField, as }
  }),
  
  // Unwind stage
  unwind: (path, preserveNullAndEmptyArrays = false) => ({
    $unwind: { path, preserveNullAndEmptyArrays }
  }),
  
  // Group stage
  group: (id, fields) => ({ $group: { _id: id, ...fields } }),
  
  // Sort stage
  sort: (fields) => ({ $sort: fields }),
  
  // Limit stage
  limit: (count) => ({ $limit: count }),
  
  // Skip stage
  skip: (count) => ({ $skip: count }),
  
  // Project stage
  project: (fields) => ({ $project: fields }),
  
  // Add fields stage
  addFields: (fields) => ({ $addFields: fields }),
  
  // Count documents
  count: (field = 'count') => ({ $count: field }),
  
  // Facet stage for multiple aggregations
  facet: (facets) => ({ $facet: facets })
};

// Common aggregation pipelines
const commonPipelines = {
  // Get statistics for a date range
  getStatsByDateRange: (dateField, startDate, endDate, groupBy = 'day') => {
    const groupFormat = {
      day: { $dateToString: { format: '%Y-%m-%d', date: `$${dateField}` } },
      week: { $dateToString: { format: '%Y-W%U', date: `$${dateField}` } },
      month: { $dateToString: { format: '%Y-%m', date: `$${dateField}` } },
      year: { $dateToString: { format: '%Y', date: `$${dateField}` } }
    };
    
    return [
      aggregationHelpers.match(buildDateRangeQuery(dateField, startDate, endDate)),
      aggregationHelpers.group(groupFormat[groupBy], {
        count: { $sum: 1 },
        date: { $first: `$${dateField}` }
      }),
      aggregationHelpers.sort({ _id: 1 })
    ];
  },
  
  // Get top items by count
  getTopItems: (groupField, limit = 10) => [
    aggregationHelpers.group(`$${groupField}`, { count: { $sum: 1 } }),
    aggregationHelpers.sort({ count: -1 }),
    aggregationHelpers.limit(limit)
  ],
  
  // Get nearby items with distance
  getNearbyItems: (longitude, latitude, maxDistance = 5000, limit = 50) => [
    ...buildNearbyQuery(longitude, latitude, maxDistance),
    aggregationHelpers.limit(limit)
  ]
};

// Database health check utilities
const healthCheck = {
  // Check connection status
  checkConnection: () => {
    const state = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    return {
      status: states[state] || 'unknown',
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name
    };
  },
  
  // Check database performance
  checkPerformance: async () => {
    const start = Date.now();
    await mongoose.connection.db.admin().ping();
    const responseTime = Date.now() - start;
    
    return {
      responseTime: `${responseTime}ms`,
      status: responseTime < 100 ? 'excellent' : responseTime < 500 ? 'good' : 'slow'
    };
  },
  
  // Get database stats
  getStats: async () => {
    try {
      const stats = await mongoose.connection.db.stats();
      return {
        collections: stats.collections,
        dataSize: `${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`,
        indexSize: `${(stats.indexSize / 1024 / 1024).toFixed(2)} MB`,
        storageSize: `${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`
      };
    } catch (error) {
      return { error: error.message };
    }
  }
};

// Error handling utilities
const handleDatabaseError = (error) => {
  // MongoDB duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    return {
      type: 'DUPLICATE_KEY',
      field,
      message: `${field} already exists`
    };
  }
  
  // Validation error
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map(err => ({
      field: err.path,
      message: err.message
    }));
    
    return {
      type: 'VALIDATION_ERROR',
      errors
    };
  }
  
  // Cast error (invalid ObjectId, etc.)
  if (error.name === 'CastError') {
    return {
      type: 'CAST_ERROR',
      field: error.path,
      message: `Invalid ${error.kind} for field ${error.path}`
    };
  }
  
  // Generic database error
  return {
    type: 'DATABASE_ERROR',
    message: error.message
  };
};

module.exports = {
  isValidObjectId,
  toObjectId,
  paginate,
  buildPaginationResponse,
  buildNearbyQuery,
  buildSearchQuery,
  buildDateRangeQuery,
  withTransaction,
  bulkWrite,
  aggregationHelpers,
  commonPipelines,
  healthCheck,
  handleDatabaseError
};
