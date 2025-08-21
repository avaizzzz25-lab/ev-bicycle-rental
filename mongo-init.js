// MongoDB initialization script for Docker
// This script runs when the MongoDB container starts for the first time

// Switch to the application database
db = db.getSiblingDB('ev-bicycle-rental');

// Create application user with read/write permissions
db.createUser({
  user: 'appuser',
  pwd: 'apppassword',
  roles: [
    {
      role: 'readWrite',
      db: 'ev-bicycle-rental'
    }
  ]
});

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "phone": 1 });
db.users.createIndex({ "drivingLicense.number": 1 });

db.bicycles.createIndex({ "location": "2dsphere" });
db.bicycles.createIndex({ "status": 1, "isActive": 1 });
db.bicycles.createIndex({ "battery.currentLevel": 1, "status": 1 });
db.bicycles.createIndex({ "qrCode": 1 }, { unique: true });
db.bicycles.createIndex({ "serialNumber": 1 }, { unique: true });

db.stations.createIndex({ "location": "2dsphere" });
db.stations.createIndex({ "status": 1, "isActive": 1 });
db.stations.createIndex({ "stationId": 1 }, { unique: true });
db.stations.createIndex({ "capacity.available": 1, "status": 1 });

db.rentals.createIndex({ "user": 1, "createdAt": -1 });
db.rentals.createIndex({ "bicycle": 1, "createdAt": -1 });
db.rentals.createIndex({ "status": 1 });
db.rentals.createIndex({ "rentalNumber": 1 }, { unique: true });
db.rentals.createIndex({ "startTime": 1, "endTime": 1 });
db.rentals.createIndex({ "startLocation.coordinates": "2dsphere" });
db.rentals.createIndex({ "endLocation.coordinates": "2dsphere" });

db.payments.createIndex({ "user": 1, "createdAt": -1 });
db.payments.createIndex({ "rental": 1 });
db.payments.createIndex({ "stripe.paymentIntentId": 1 }, { unique: true });
db.payments.createIndex({ "stripe.chargeId": 1 });
db.payments.createIndex({ "status": 1 });
db.payments.createIndex({ "paymentNumber": 1 }, { unique: true });
db.payments.createIndex({ "createdAt": -1 });

print('Database initialization completed successfully');
print('Created indexes for all collections');
print('Application user created with readWrite permissions');
