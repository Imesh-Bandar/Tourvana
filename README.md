# Tourvana - Tourism Platform Frontend

A comprehensive React-based tourism platform built with TypeScript, Tailwind CSS, and modern web technologies. This application serves different user roles including customers, providers (event managers, hotel managers, tour guides, food providers), and administrators.

## 🚀 Features

### Authentication & User Management
- **Multi-step Registration**: Role-based registration with provider-specific forms
- **JWT Authentication**: Secure token-based authentication with auto-refresh
- **Role-based Access Control**: Different interfaces for different user types
- **Profile Management**: Users can edit profiles and upload profile pictures

### Admin Features
- **User Management**: Approve/reject provider registrations
- **Document Verification**: Review and approve provider documents
- **Dashboard**: Overview of platform statistics and pending approvals
- **Provider Filtering**: Filter users by role and verification status

### Event Manager Features
- **Event CRUD**: Create, read, update, delete events with image uploads
- **Booking Management**: View and approve/reject event bookings
- **Event Analytics**: Track registrations and capacity
- **Featured Events**: Mark events as featured for homepage display

### Hotel Manager Features
- **Room Management**: Add, edit, and manage hotel rooms
- **Room Bookings**: Handle room reservation requests
- **Package Management**: Create special hotel packages and deals
- **Availability Control**: Enable/disable room availability

### Customer Features
- **Search & Discovery**: Search providers by location, date, and type
- **Booking System**: Book events, rooms, and services
- **Booking History**: View past and upcoming bookings
- **Provider Reviews**: Rate and review service providers

### Technical Features
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **File Uploads**: Support for images and documents using FormData
- **Real-time Notifications**: Toast notifications for user feedback
- **Pagination**: Efficient data loading with pagination
- **Search & Filtering**: Advanced search and filtering capabilities
- **Loading States**: Proper loading indicators and empty states

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **State Management**: React Context API
- **HTTP Client**: Axios with interceptors
- **Form Handling**: React Hook Form
- **File Uploads**: FormData API
- **Notifications**: React Hot Toast
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Testing**: Vitest + React Testing Library

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tourvana-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your API base URL:
   ```
   VITE_API_BASE_URL=http://localhost:8085
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   Open [http://localhost:3000](http://localhost:3000) in your browser

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## 🏗️ Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Base UI components (Button, Input, etc.)
│   └── layout/          # Layout components (Navbar, Layout)
├── contexts/            # React Context providers
├── lib/                 # Utility libraries
├── pages/               # Page components
│   ├── admin/           # Admin pages
│   ├── auth/            # Authentication pages
│   ├── events/          # Event management pages
│   ├── rooms/           # Room management pages
│   └── packages/        # Package management pages
├── types/               # TypeScript type definitions
└── main.tsx            # Application entry point
```

## 🎯 Key Components

### UI Components
- **Button**: Customizable button with loading states
- **Input**: Form input with validation support
- **Card**: Content container component
- **Modal**: Overlay modal for dialogs
- **Pagination**: Data pagination component
- **SearchBar**: Search input with clear functionality
- **FileUpload**: Drag-and-drop file upload component
- **DateRangePicker**: Date range selection component
- **Badge**: Status and category indicators
- **Spinner**: Loading indicator component
- **EmptyState**: Empty data state component

### Layout Components
- **Navbar**: Responsive navigation with role-based menu
- **Layout**: Main application layout wrapper
- **ProtectedRoute**: Route protection based on authentication and roles

## 🔐 Authentication Flow

1. **Login**: POST `/api/v1/auth/login`
2. **Registration**: Multi-step process with role selection
3. **Token Storage**: JWT stored in localStorage (consider httpOnly cookies for production)
4. **Auto-refresh**: Automatic token refresh on API calls
5. **Role-based Access**: Different routes and features based on user role

## 📱 API Integration

### Base Configuration
```typescript
// Axios instance with base URL and interceptors
const api = axios.create({
  baseURL: process.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});
```

### Key API Endpoints

#### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `PUT /api/v1/auth/edit/profile` - Update profile

#### Admin
- `GET /api/v1/admin/users/pending-verification` - Get pending users
- `PUT /api/v1/admin/users/verify/{provider_type}` - Approve/reject provider
- `PUT /api/v1/admin/users/verify/{provider_type}/documents` - Approve documents

#### Events
- `GET /api/v1/events/manager` - Get manager's events
- `POST /api/v1/events` - Create event (FormData)
- `PUT /api/v1/events/{id}` - Update event
- `DELETE /api/v1/events/{id}` - Delete event

#### Bookings
- `GET /api/v1/bookings/event/{eventId}` - Get event bookings
- `PUT /api/v1/bookings/{id}` - Update booking status

#### Rooms
- `GET /api/v1/rooms` - Get rooms
- `POST /api/v1/rooms` - Create room (FormData)
- `PUT /api/v1/rooms/{id}` - Update room
- `DELETE /api/v1/rooms/{id}` - Delete room

## 🧪 Testing

### Test Admin Credentials
```
Email: admin@tourvana.com
Password: Admin@123
```

### Example API Calls

#### Login Admin
```bash
curl -X POST http://localhost:8085/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tourvana.com","password":"Admin@123"}'
```

#### Get Pending Users
```bash
curl -X GET http://localhost:8085/api/v1/admin/users/pending-verification \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Approve Provider
```bash
curl -X PUT http://localhost:8085/api/v1/admin/users/verify/hotel_manager \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId":"USER_ID","approved":true}'
```

## 🎨 Styling Guidelines

- **Mobile-first**: Design for mobile, enhance for desktop
- **Consistent Spacing**: Use Tailwind's spacing scale
- **Color Scheme**: Primary blue theme with semantic colors
- **Typography**: Clear hierarchy with proper font weights
- **Accessibility**: Proper contrast ratios and focus states

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Environment Variables
- `VITE_API_BASE_URL`: Backend API base URL

### Deployment Platforms
- **Vercel**: Zero-config deployment
- **Netlify**: Static site hosting
- **AWS S3 + CloudFront**: Scalable hosting solution

## 🔒 Security Considerations

- **Token Storage**: Consider httpOnly cookies for production
- **Input Validation**: Client and server-side validation
- **File Upload**: Validate file types and sizes
- **CORS**: Configure proper CORS policies
- **CSP**: Implement Content Security Policy

## 🐛 Known Issues & Limitations

- Some features are placeholder implementations (marked as "coming soon")
- File upload progress indicators could be enhanced
- Offline functionality not implemented
- Real-time notifications not implemented

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review existing issues
- Create a new issue with detailed information

---

**Built with ❤️ for the Sri Lankan tourism industry**