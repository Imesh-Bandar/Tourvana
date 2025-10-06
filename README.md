# Tourvana - Tourist Booking Platform

A comprehensive tourist booking platform that allows users to discover and book services from verified local providers including food providers, event managers, hotel managers, and tour guides.

## 🚀 Features

### For Tourists
- **Browse Providers**: Discover food providers, event managers, hotels, and tour guides
- **Service Details**: View detailed information about services and offers
- **Booking System**: Book services with date, time, and special requests
- **Dashboard**: Manage all bookings in one place with category-wise organization
- **Search & Filter**: Find providers by location, type, and keywords
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### For Providers
- **Service Management**: Add and manage multiple services and offers
- **Booking Management**: View and manage incoming bookings
- **Provider Profiles**: Detailed profiles with images, ratings, and business hours
- **Verification System**: Verified provider badges for trust and credibility

## 🏗️ Architecture

### Backend (Node.js + Express + MongoDB)
- **Models**: User, Provider, Service, Booking
- **API Endpoints**: RESTful APIs for all CRUD operations
- **Authentication**: JWT-based authentication system
- **Database**: MongoDB with Mongoose ODM

### Frontend (React + Vite + Tailwind CSS)
- **Components**: Modular React components
- **Routing**: React Router for navigation
- **Styling**: Tailwind CSS with custom components
- **State Management**: React hooks for state management
- **Icons**: React Icons for consistent iconography

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the backend directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/tourvana
   PORT=8085
   JWT_SECRET=your_jwt_secret_here
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system

5. **Create sample data**
   ```bash
   npm run create-sample-data
   ```

6. **Start the backend server**
   ```bash
   npm run dev
   ```

   The backend will be available at `http://localhost:8085`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

## 🗄️ Database Schema

### User Model
- Basic user information (name, email, phone)
- User type (tourist, provider, admin)
- Profile settings and preferences
- Authentication data

### Provider Model
- Provider details (name, description, location)
- Provider type (Food-Provider, Event-Manager, Hotel-Manager, Tour-Guide)
- Business information (hours, contact, social media)
- Images and verification status
- Ratings and reviews

### Service Model
- Service details (name, description, price)
- Service type and category
- Availability and capacity
- Features, inclusions, and exclusions
- Terms and cancellation policy

### Booking Model
- Booking information (dates, times, people)
- Customer and provider references
- Payment and status tracking
- Special requests and notes

## 🎨 UI/UX Features

### Design System
- **Color Palette**: Blue and purple gradients with gray accents
- **Typography**: Clean, modern font stack
- **Components**: Card-based design with hover effects
- **Icons**: Consistent iconography using React Icons
- **Images**: High-quality Unsplash images throughout

### Responsive Design
- Mobile-first approach
- Breakpoints for tablet and desktop
- Touch-friendly interface elements
- Optimized for all screen sizes

### Interactive Elements
- Smooth animations and transitions
- Hover effects on cards and buttons
- Loading states and error handling
- Modal dialogs for booking

## 🔧 API Endpoints

### Providers
- `GET /api/providers` - Get all providers
- `GET /api/providers/:id` - Get provider by ID
- `GET /api/providers/type/:type` - Get providers by type

### Services
- `GET /api/services` - Get all services
- `GET /api/services/:id` - Get service by ID
- `GET /api/services?providerId=:id` - Get services by provider

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/tourist/:id` - Get tourist bookings
- `PUT /api/bookings/:id/status` - Update booking status

### Search
- `GET /api/search?q=:query&type=:type&location=:location` - Search providers and services

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tourvana
   ```

2. **Set up both backend and frontend** (follow installation steps above)

3. **Access the application**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:8085`

4. **Explore the features**
   - Browse providers on the homepage
   - Click "View Details" to see provider information
   - Use the dashboard to manage bookings
   - Try the search and filter functionality

## 📱 Screenshots

### Homepage
- Hero section with video background
- Provider type filters
- Provider cards with images and ratings
- Search functionality

### Provider Details
- Detailed provider information
- Service listings with pricing
- Booking modal with form
- Business hours and contact info

### Dashboard
- Booking statistics
- Category-wise organization
- Status tracking
- Search and filter options

## 🛠️ Development

### Project Structure
```
tourvana/
├── backend/
│   ├── src/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── controller/      # Business logic
│   │   └── middleware/      # Custom middleware
│   ├── server.js           # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── pages/       # Page components
│   │   │   └── common/      # Shared components
│   │   ├── App.jsx         # Main app component
│   │   └── index.css       # Global styles
│   └── package.json
└── README.md
```

### Available Scripts

#### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run create-sample-data` - Create sample data

#### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Email: support@tourvana.com
- Documentation: [Link to docs]
- Issues: [GitHub Issues]

## 🔮 Future Enhancements

- Real-time notifications
- Payment integration
- Review and rating system
- Advanced search filters
- Mobile app development
- Multi-language support
- Analytics dashboard
- Provider onboarding flow

---

Built with ❤️ by the Tourvana Team