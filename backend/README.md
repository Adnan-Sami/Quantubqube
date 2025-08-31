# QuantubQube Dashboard - Backend

A robust Node.js backend API for the QuantubQube Dashboard with SQLite database, JWT authentication, and comprehensive CRUD operations.

## 🚀 Features

### API Endpoints
- **Authentication**: Login, registration, profile management
- **Sites Management**: CRUD operations for site information
- **Panel Members**: Complete panel member and monthly data management
- **Security**: JWT authentication, rate limiting, input validation

### Database
- **SQLite**: Lightweight, file-based database
- **Automatic Setup**: Tables created on first run
- **Sample Data**: Pre-populated with demo content
- **Foreign Keys**: Proper relationships between entities

### Security Features
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Input Validation**: Express-validator for request validation
- **Rate Limiting**: Protection against abuse
- **CORS Configuration**: Secure cross-origin requests

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite with better-sqlite3
- **Authentication**: JWT + bcrypt
- **Validation**: Express-validator
- **Security**: Helmet, CORS, Rate Limiting
- **Logging**: Morgan

## 📦 Installation

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Server will start on port 5000**
   API available at [http://localhost:5000/api](http://localhost:5000/api)

## 🔐 Default Credentials

- **Username**: `admin`
- **Password**: `admin123`

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout

### Sites
- `GET /api/sites` - Get all sites
- `GET /api/sites/:id` - Get single site
- `POST /api/sites` - Create new site (auth required)
- `PUT /api/sites/:id` - Update site (auth required)
- `DELETE /api/sites/:id` - Delete site (auth required)

### Panel Members
- `GET /api/panels` - Get all panel members
- `GET /api/panels/:id` - Get single panel member
- `POST /api/panels` - Create new member (auth required)
- `PUT /api/panels/:id` - Update member (auth required)
- `DELETE /api/panels/:id` - Delete member (auth required)

### Monthly Data
- `POST /api/panels/:id/monthly-data` - Add monthly data (auth required)
- `PUT /api/panels/monthly-data/:dataId` - Update monthly data (auth required)
- `DELETE /api/panels/monthly-data/:dataId` - Delete monthly data (auth required)

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Sites Table
```sql
CREATE TABLE sites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  countries TEXT NOT NULL,
  carriers TEXT NOT NULL,
  messages INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Panel Members Table
```sql
CREATE TABLE panel_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Leader', 'Sub Leader', 'Lead Generator')),
  photo TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Monthly Data Table
```sql
CREATE TABLE monthly_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL,
  month TEXT NOT NULL,
  dates_worked INTEGER NOT NULL,
  working_hours INTEGER NOT NULL,
  payout DECIMAL(10,2) NOT NULL,
  total_paid DECIMAL(10,2) NOT NULL,
  pay_date DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES panel_members (id) ON DELETE CASCADE
);
```

## 🔧 Configuration

### Environment Variables
```env
NODE_ENV=development
PORT=5000
DATABASE_PATH=./data/dashboard.db
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
LOG_LEVEL=info
```

### JWT Configuration
- **Secret**: Set via `JWT_SECRET` environment variable
- **Expiration**: 24 hours (configurable in code)
- **Algorithm**: HS256

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Setup
1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Configure proper `FRONTEND_URL`
4. Set up reverse proxy (nginx/Apache)
5. Use PM2 or similar process manager

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🔒 Security Considerations

### Authentication
- JWT tokens expire after 24 hours
- Passwords are hashed using bcrypt
- Rate limiting prevents brute force attacks

### Input Validation
- All inputs are validated using express-validator
- SQL injection protection via parameterized queries
- XSS protection via Helmet middleware

### CORS
- Configurable origin restrictions
- Credentials support for authenticated requests
- Secure by default

## 📝 Logging

- **HTTP Requests**: Morgan combined logging
- **Database Operations**: Console logging for debugging
- **Authentication**: Login attempts and failures logged
- **Errors**: Comprehensive error logging with stack traces

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Test Coverage
- API endpoint testing
- Authentication flow testing
- Database operation testing
- Input validation testing

## 🔮 Future Enhancements

- [ ] Database migrations
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Advanced logging (Winston)
- [ ] Caching layer (Redis)
- [ ] File upload support
- [ ] Email notifications
- [ ] WebSocket support
- [ ] Advanced analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository or contact the development team.

---

**Built with ❤️ using Node.js, Express, and SQLite**
