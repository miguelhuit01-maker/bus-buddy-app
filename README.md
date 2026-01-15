# Bus Buddy - Bus Booking Application

[![CI](https://github.com/miguelhuit01-maker/bus-buddy-app/actions/workflows/ci.yml/badge.svg)](https://github.com/miguelhuit01-maker/bus-buddy-app/actions/workflows/ci.yml)

A modern, full-stack bus booking application built with React, TypeScript, and Prisma.

## Features

### 🚍 **Core Booking System**
- **Route Management**: Browse available bus routes with schedules and pricing
- **Real-time Seat Selection**: Interactive seat map with availability tracking
- **Booking Management**: Complete booking lifecycle from search to confirmation
- **Customer Dashboard**: View booking history and manage reservations

### 👥 **User Management**
- **Customer Registration**: Secure sign-up and login system
- **Admin Dashboard**: Comprehensive admin panel for managing routes, buses, and bookings
- **Role-based Access**: Separate views for customers and administrators

### 🎨 **Modern UI/UX**
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Interactive Maps**: Google Maps integration for route visualization
- **Real-time Updates**: Live seat availability and booking status
- **Accessibility**: Built with accessibility best practices

### 🛠 **Technical Features**
- **TypeScript**: Full type safety across frontend and backend
- **Prisma ORM**: Modern database management with SQLite
- **React Context**: Clean state management without external libraries
- **Tailwind CSS**: Utility-first styling for rapid development

## How to Find and Clone the Repository

### 🔍 **Searching for the Repository**

Your friends can find your Bus Buddy application on GitHub by:

1. **Direct URL**: Visit https://github.com/miguelhuit01-maker/bus-buddy-app
2. **GitHub Search**: Search for "bus-buddy-app" or "Bus Buddy" on GitHub
3. **Username Search**: Look for repositories under the username "miguelhuit01-maker"

### 📥 **Cloning the Repository**

Once they find the repository, they can clone it using:

```bash
# Clone the repository
git clone https://github.com/miguelhuit01-maker/bus-buddy-app.git

# Navigate to the project directory
cd bus-buddy-app

# Install dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

## Recent Changes — Status-based booking controls (Admin) ✅

We added strict status-based controls to prevent invalid booking state transitions and accidental confirmations. These changes include:

- **Frontend (Admin Dashboard)**: The Confirm action is now only shown for bookings with status `new` or `pending`. Bookings with status `confirmed` or `cancelled` will not display a Confirm button; the Cancel action is disabled for `confirmed` bookings.
- **Backend (API)**: The bookings API now validates state transitions and rejects attempts to confirm bookings that are already `confirmed` or `cancelled`, returning clear 4xx errors. This prevents double confirmations and unauthorized state changes.
- **Files changed**: `src/pages/dashboard/BookingsAdmin.tsx` (UI & action controls) and `server/src/routes/bookings.ts` (backend validations).

Why this change?

- Ensures data integrity and prevents accidental or malicious state changes.
- Improves admin UX by hiding invalid actions and surfacing clear errors on the backend.

What to test:

- As an admin, only see **Confirm** for `new`/`pending` bookings and ensure **Cancel** is disabled for `confirmed` bookings.
- Attempt to call the PATCH endpoint to set `status: 'confirmed'` on an already confirmed booking and verify the server returns a 400 error.

If you want, I can open a PR and add CI/branch protection to enforce code reviews before merging.

## How to Visit the Live Site

### 🌐 **GitHub Repository Link**
Share this link with your friends to visit the repository:
**https://github.com/miguelhuit01-maker/bus-buddy-app**

### 🚀 **For a Live Demo**
To see the application running, your friends will need to:

1. **Clone the repository** (instructions above)
2. **Follow the setup guide** in this README
3. **Run the development servers** locally

### 💡 **Alternative: Deploy to a Hosting Platform**
For a live, publicly accessible version, consider deploying to:
- **Vercel** (Frontend) + **Railway** (Backend)
- **Netlify** (Frontend) + **Render** (Backend)
- **GitHub Pages** (Frontend only - requires API backend separately)

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Hook Form** for form management
- **React Hot Toast** for notifications

### Backend
- **Node.js** with TypeScript
- **Express.js** for API server
- **Prisma ORM** for database management
- **SQLite** for local development
- **bcrypt** for password hashing
- **jsonwebtoken** for authentication

### Development Tools
- **ESLint** for code quality
- **Prettier** for code formatting
- **Git** for version control

## Installation

### Prerequisites
- Node.js (version 18 or higher)
- npm or yarn package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/miguelhuit01-maker/bus-buddy-app.git
   cd bus-buddy
   ```

2. **Install dependencies**
   ```bash
   # Install frontend dependencies
   npm install
   
   # Install backend dependencies
   cd server
   npm install
   cd ..
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env with your configuration
   # Required variables:
   # JWT_SECRET=your-secret-key
   # DATABASE_URL=file:./dev.db
   ```

4. **Set up the database**
   ```bash
   # Run database migrations
   cd server
   npx prisma migrate dev
   
   # Seed the database with sample data
   npx prisma db seed
   cd ..
   ```

5. **Start the development servers**
   ```bash
   # Start the frontend (in one terminal)
   npm run dev
   
   # Start the backend (in another terminal)
   cd server
   npm run dev
   ```

6. **Open your browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000

## Project Structure

```
bus-buddy/
├── server/                 # Backend API server
│   ├── src/
│   │   ├── index.ts       # Main server file
│   │   ├── routes/        # API endpoints
│   │   ├── middleware/    # Authentication middleware
│   │   └── prisma/        # Database schema and migrations
│   └── package.json
├── src/                   # Frontend React application
│   ├── components/        # Reusable UI components
│   ├── pages/            # Page components
│   ├── contexts/         # React context providers
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions
│   └── App.tsx           # Main app component
├── public/               # Static assets
├── package.json          # Frontend dependencies
└── README.md            # This file
```

## Usage

### For Customers
1. **Sign Up/Login**: Create an account or log in to access booking features
2. **Search Routes**: Use the search form to find available routes
3. **Select Seats**: Choose your preferred seats on the interactive seat map
4. **Complete Booking**: Review your booking and confirm
5. **View Tickets**: Access your booking history and tickets in the dashboard

### For Administrators
1. **Admin Login**: Use admin credentials to access the admin dashboard
2. **Manage Routes**: Add, edit, or remove bus routes
3. **Manage Buses**: Configure bus details and seat layouts
4. **View Bookings**: Monitor all bookings and customer information
5. **System Settings**: Configure application settings

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Routes
- `GET /api/routes` - Get all available routes
- `GET /api/routes/:id` - Get specific route details
- `POST /api/routes` - Create new route (admin only)
- `PUT /api/routes/:id` - Update route (admin only)
- `DELETE /api/routes/:id` - Delete route (admin only)

### Bookings
- `GET /api/bookings` - Get user's bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/:id` - Get booking details
- `DELETE /api/bookings/:id` - Cancel booking

### Buses
- `GET /api/buses` - Get all buses
- `POST /api/buses` - Create new bus (admin only)
- `PUT /api/buses/:id` - Update bus (admin only)
- `DELETE /api/buses/:id` - Delete bus (admin only)

## Development

### Adding New Features
1. Follow the existing code structure and patterns
2. Use TypeScript for type safety
3. Write tests for new functionality
4. Update this README if needed

### Code Style
- Use ESLint and Prettier for consistent formatting
- Follow TypeScript best practices
- Use meaningful variable and function names
- Add JSDoc comments for complex functions

### Database Changes
1. Update the Prisma schema in `server/prisma/schema.prisma`
2. Create a new migration: `npx prisma migrate dev`
3. Update any related API endpoints and frontend components

## Deployment

### Frontend Deployment
The frontend is built with Vite and can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- Any static hosting service

### Backend Deployment
The backend can be deployed to:
- Railway
- Render
- Heroku
- AWS (with additional configuration)

### Environment Variables for Production
```
NODE_ENV=production
JWT_SECRET=your-production-secret
DATABASE_URL=your-production-database-url
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit them: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions:
1. Check the existing issues on GitHub
2. Create a new issue with detailed information
3. Include steps to reproduce the problem

## Acknowledgments

- Built with modern React and TypeScript
- Uses Prisma for database management
- Features responsive design with Tailwind CSS
- Includes comprehensive authentication and authorization
