# QuantubQube Dashboard

A modern, interactive web dashboard for managing sites, countries, carriers, panels, and payouts. Built with React/Next.js frontend and Node.js/Express backend with SQLite database.

## 🏗️ Project Structure

```
quantubqube/
├── frontend/          # React + Next.js frontend application
├── backend/           # Node.js + Express backend API
└── README.md          # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### 1. Start Backend
```bash
cd backend
npm install
npm run dev
```
Backend will run on [http://localhost:5000](http://localhost:5000)

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend will run on [http://localhost:3000](http://localhost:3000)

## 🔐 Default Admin Access
- **Username**: `admin`
- **Password**: `admin123`

## 🎯 Features

### Frontend Dashboard
- **Site Information Cards**: Display site names, clickable links, countries, carriers, and message counts
- **Panel Members Table**: Shows members with roles (Leader, Sub Leader, Lead Generator) and monthly data
- **Interactive Elements**: Smooth animations, hover effects, and responsive layouts
- **Search & Filter**: Filter panel members by role and search by name

### Admin Panel
- **CRUD Operations**: Create, read, update, and delete sites and panel members
- **Role Management**: Assign and edit member roles
- **Data Management**: Edit payout, working hours, dates, and messages

### Backend API
- **RESTful API**: Complete CRUD operations for all entities
- **JWT Authentication**: Secure token-based authentication
- **SQLite Database**: Lightweight, file-based database with automatic setup
- **Input Validation**: Comprehensive request validation
- **Security**: Rate limiting, CORS, Helmet security headers

## 🛠️ Technology Stack

### Frontend
- **React 18** + **Next.js 14**
- **TailwindCSS** for styling
- **Framer Motion** for animations
- **TypeScript** for type safety
- **Lucide React** for icons

### Backend
- **Node.js** + **Express.js**
- **SQLite** with better-sqlite3
- **JWT** + **bcrypt** for authentication
- **Express-validator** for input validation
- **Helmet**, **CORS**, **Rate Limiting** for security

## 📊 Database Schema

The application automatically creates these tables on first run:

- **users**: User authentication and roles
- **sites**: Site information (name, URL, countries, carriers, messages)
- **panel_members**: Panel member details and roles
- **monthly_data**: Monthly working data for each member

## 🔧 Configuration

### Backend Environment
Copy `backend/env.example` to `backend/.env` and configure:
```env
NODE_ENV=development
PORT=5000
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3000
```

### Frontend Environment
Create `frontend/.env.local` for API configuration:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🚀 Deployment

### Backend Production
```bash
cd backend
npm run build
npm start
```

### Frontend Production
```bash
cd frontend
npm run build
npm start
```

### Environment Setup
1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Configure proper `FRONTEND_URL`
4. Set up reverse proxy (nginx/Apache)

## 📱 Responsive Design

- **Desktop**: Full two-column layout
- **Tablet**: Responsive grid adjustments  
- **Mobile**: Single-column stacked layout
- **Touch-friendly**: Optimized for mobile interactions

## 🔒 Security Features

- JWT authentication with 24-hour expiration
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- CORS configuration
- Helmet security headers

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🔮 Future Enhancements

- [ ] Real-time data updates with WebSockets
- [ ] Advanced analytics dashboard
- [ ] Data visualization charts
- [ ] Bulk import/export functionality
- [ ] Advanced filtering and sorting
- [ ] Dark mode support
- [ ] Multi-language support
- [ ] Advanced user management

## 📁 Detailed Documentation

- **[Frontend README](frontend/README.md)** - Complete frontend setup and usage
- **[Backend README](backend/README.md)** - Complete backend setup and API documentation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository or contact the development team.

---

**Built with ❤️ using modern web technologies**
