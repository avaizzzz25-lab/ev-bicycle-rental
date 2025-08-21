# Electric Bicycle Rental App

A comprehensive electric bicycle rental platform that allows users to find, rent, and return electric bicycles in their area.

## Features

- **User Management**: Registration, authentication, and profile management
- **Bicycle Fleet Management**: Real-time tracking of bicycle availability, location, and battery status
- **Rental System**: Easy booking, duration tracking, and pricing calculation
- **Payment Processing**: Secure payment integration for rentals and deposits
- **Location Services**: GPS tracking and map integration for finding nearby bikes
- **Admin Dashboard**: Fleet management and analytics for administrators
- **Mobile Responsive**: Works seamlessly on desktop and mobile devices

## Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Socket.io** for real-time updates
- **Stripe** for payment processing
- **Multer** for file uploads

### Frontend
- **React** with functional components and hooks
- **React Router** for navigation
- **Material-UI** for component library
- **Leaflet** for maps integration
- **Axios** for API calls
- **Socket.io-client** for real-time features

## Project Structure

```
ev-bicycle-rental/
├── server/                 # Backend API
│   ├── controllers/        # Route controllers
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── config/            # Configuration files
│   ├── utils/             # Utility functions
│   └── tests/             # Backend tests
├── client/                # Frontend React app
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   └── styles/        # CSS/styling files
│   └── public/            # Static assets
└── docs/                  # Documentation
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies for all parts:
   ```bash
   npm run install:all
   ```

3. Set up environment variables (see .env.example files)

4. Start the development servers:
   ```bash
   npm run dev
   ```

This will start both the backend server (port 5000) and frontend development server (port 3000).

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Bicycles
- `GET /api/bicycles` - Get available bicycles
- `GET /api/bicycles/:id` - Get bicycle details
- `PUT /api/bicycles/:id/location` - Update bicycle location

### Rentals
- `POST /api/rentals` - Create new rental
- `GET /api/rentals/user/:userId` - Get user's rental history
- `PUT /api/rentals/:id/end` - End rental

### Payments
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/payments/confirm` - Confirm payment

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.
