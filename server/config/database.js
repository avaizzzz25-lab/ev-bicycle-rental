const mongoose = require('mongoose');

// Database connection configuration
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Set up connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('Mongoose connected to MongoDB');
    });

    mongoose.connection.on('error', (err) => {
      console.error('Mongoose connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('Mongoose disconnected from MongoDB');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Database seeding functions
const seedDatabase = async () => {
  try {
    const User = require('../models/User');
    const Bicycle = require('../models/Bicycle');
    const Station = require('../models/Station');

    // Check if data already exists
    const userCount = await User.countDocuments();
    const bicycleCount = await Bicycle.countDocuments();
    const stationCount = await Station.countDocuments();

    if (userCount > 0 || bicycleCount > 0 || stationCount > 0) {
      console.log('Database already contains data, skipping seed');
      return;
    }

    console.log('Seeding database with initial data...');

    // Create admin user
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@evbicycle.com',
      password: 'admin123',
      phone: '+1234567890',
      dateOfBirth: new Date('1990-01-01'),
      address: {
        street: '123 Admin St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'US'
      },
      role: 'admin',
      isVerified: true,
      drivingLicense: {
        number: 'ADMIN123456',
        expiryDate: new Date('2025-12-31'),
        isVerified: true
      }
    });
    await adminUser.save();
    console.log('Admin user created');

    // Create sample stations
    const stations = [
      {
        name: 'Central Park Station',
        stationId: 'CPS001',
        description: 'Main station near Central Park entrance',
        location: {
          coordinates: [-73.9712, 40.7831] // Central Park, NYC
        },
        address: {
          street: '1 Central Park West',
          city: 'New York',
          state: 'NY',
          zipCode: '10023',
          country: 'US'
        },
        capacity: { total: 20, bicycles: 15, available: 12 },
        type: 'premium',
        features: ['charging_stations', 'covered_parking', 'security_cameras', 'lighting'],
        charging: {
          hasCharging: true,
          chargingPorts: 10,
          availablePorts: 8,
          chargingSpeed: 'fast',
          powerOutput: 500,
          connectorTypes: ['Type-C', 'Standard']
        }
      },
      {
        name: 'Times Square Station',
        stationId: 'TSS001',
        description: 'Busy station in the heart of Times Square',
        location: {
          coordinates: [-73.9855, 40.7580] // Times Square, NYC
        },
        address: {
          street: '1560 Broadway',
          city: 'New York',
          state: 'NY',
          zipCode: '10036',
          country: 'US'
        },
        capacity: { total: 30, bicycles: 25, available: 20 },
        type: 'standard',
        features: ['security_cameras', 'lighting', 'payment_kiosk']
      },
      {
        name: 'Brooklyn Bridge Station',
        stationId: 'BBS001',
        description: 'Station near Brooklyn Bridge with great views',
        location: {
          coordinates: [-73.9969, 40.7061] // Brooklyn Bridge, NYC
        },
        address: {
          street: '1 Brooklyn Bridge',
          city: 'New York',
          state: 'NY',
          zipCode: '10038',
          country: 'US'
        },
        capacity: { total: 15, bicycles: 10, available: 8 },
        type: 'standard',
        features: ['lighting', 'transit_connection']
      }
    ];

    const createdStations = await Station.insertMany(stations);
    console.log(`${createdStations.length} stations created`);

    // Create sample bicycles
    const bicycles = [];
    const brands = ['Tesla Bike', 'Eco Rider', 'Green Wheels', 'Urban Cruiser'];
    const colors = ['Red', 'Blue', 'Green', 'Black', 'White'];
    const frameSizes = ['S', 'M', 'L'];

    for (let i = 1; i <= 50; i++) {
      const stationIndex = Math.floor(Math.random() * createdStations.length);
      const station = createdStations[stationIndex];
      
      bicycles.push({
        model: `Model ${i}`,
        brand: brands[Math.floor(Math.random() * brands.length)],
        serialNumber: `SN${i.toString().padStart(6, '0')}`,
        qrCode: `QR${i.toString().padStart(6, '0')}`,
        specifications: {
          batteryCapacity: 500 + Math.floor(Math.random() * 300), // 500-800 Wh
          maxRange: 40 + Math.floor(Math.random() * 40), // 40-80 km
          maxSpeed: 25 + Math.floor(Math.random() * 10), // 25-35 km/h
          weight: 20 + Math.floor(Math.random() * 10), // 20-30 kg
          frameSize: frameSizes[Math.floor(Math.random() * frameSizes.length)],
          color: colors[Math.floor(Math.random() * colors.length)],
          wheelSize: 26,
          gearCount: 7
        },
        location: {
          coordinates: [
            station.location.coordinates[0] + (Math.random() - 0.5) * 0.001,
            station.location.coordinates[1] + (Math.random() - 0.5) * 0.001
          ]
        },
        address: station.address,
        battery: {
          currentLevel: 60 + Math.floor(Math.random() * 40), // 60-100%
          lastCharged: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000), // Within last 24 hours
          cycleCount: Math.floor(Math.random() * 100),
          health: 85 + Math.floor(Math.random() * 15) // 85-100%
        },
        pricing: {
          baseRate: 15, // 15 cents per minute
          hourlyRate: 800, // $8 per hour
          dailyRate: 4000, // $40 per day
          deposit: 5000 // $50 deposit
        },
        purchaseDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Within last year
        warrantyExpiry: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000) // 2 years from now
      });
    }

    const createdBicycles = await Bicycle.insertMany(bicycles);
    console.log(`${createdBicycles.length} bicycles created`);

    console.log('Database seeding completed successfully');

  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

// Database cleanup function
const cleanupDatabase = async () => {
  try {
    if (process.env.NODE_ENV === 'test') {
      await mongoose.connection.db.dropDatabase();
      console.log('Test database cleaned up');
    }
  } catch (error) {
    console.error('Error cleaning up database:', error);
  }
};

// Database health check
const checkDatabaseHealth = async () => {
  try {
    const state = mongoose.connection.readyState;
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    return {
      status: states[state],
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      name: mongoose.connection.name
    };
  } catch (error) {
    return {
      status: 'error',
      error: error.message
    };
  }
};

module.exports = {
  connectDB,
  seedDatabase,
  cleanupDatabase,
  checkDatabaseHealth
};
