# QuantubQube Dashboard - Frontend

A modern, interactive web dashboard frontend built with React, Next.js, and TailwindCSS.

## 🚀 Features

### Main Dashboard
- **Site Information Cards**: Display site names, clickable links, countries, carriers, and message counts
- **Panel Members Table**: Shows members with roles (Leader, Sub Leader, Lead Generator) and monthly data
- **Interactive Elements**: Smooth animations, hover effects, and responsive layouts
- **Search & Filter**: Filter panel members by role and search by name

### Admin Panel
- **Simple Login**: Access with admin/admin123 credentials
- **CRUD Operations**: Create, read, update, and delete sites and panel members
- **Role Management**: Assign and edit member roles
- **Data Management**: Edit payout, working hours, dates, and messages

### UI/UX Features
- **Modern Design**: Minimalist design with soft shadows and gradient highlights
- **Smooth Animations**: Framer Motion animations for premium feel
- **Responsive Layout**: Works on desktop, tablet, and mobile devices
- **Interactive Components**: Hover states, transitions, and smooth interactions

## 🛠️ Technology Stack

- **Frontend**: React 18 + Next.js 14
- **Styling**: TailwindCSS with custom animations
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Type Safety**: TypeScript
- **State Management**: React Hooks

## 📦 Installation

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔐 Admin Access

- **Username**: `admin`
- **Password**: `admin123`

## 🎯 Key Components

### SiteCard
- Displays site information with interactive elements
- Shows countries and carriers as colored badges
- Clickable site URLs with external link indicators

### PanelTable
- Expandable rows showing monthly data
- Role-based color coding and icons
- CSV export functionality
- Search and filter capabilities

### AdminLogin
- Simple authentication system
- Tabbed interface for managing sites and panels
- Modal forms for editing data
- CRUD operations for all entities

## 🎨 Design System

### Colors
- **Primary**: Blue gradient (#0ea5e9 to #0369a1)
- **Secondary**: Gray scale (#f8fafc to #0f172a)
- **Accents**: Yellow (Leader), Blue (Sub Leader), Green (Lead Generator)

### Animations
- **Fade In**: Smooth opacity transitions
- **Slide Up**: Subtle upward movements
- **Scale In**: Gentle scaling effects
- **Hover Effects**: Interactive feedback on all clickable elements

### Shadows
- **Soft**: Subtle depth for cards
- **Medium**: Enhanced depth for hover states
- **Large**: Prominent depth for modals

## 📱 Responsive Design

- **Desktop**: Full two-column layout
- **Tablet**: Responsive grid adjustments
- **Mobile**: Single-column stacked layout
- **Touch-friendly**: Optimized for mobile interactions

## 🔧 Customization

### Adding New Sites
1. Access Admin Panel
2. Click "Add Site"
3. Fill in site details
4. Save changes

### Managing Panel Members
1. Access Admin Panel
2. Switch to "Panel Members" tab
3. Add, edit, or delete members
4. Assign appropriate roles

### Styling Changes
- Modify `tailwind.config.js` for theme customization
- Update `app/globals.css` for custom CSS
- Adjust component classes for layout changes

## 🚀 Deployment

### Build for Production
```bash
npm run build
npm start
```

### Environment Variables
Create a `.env.local` file for production settings:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 📊 Data Structure

### Site Object
```typescript
interface Site {
  id: number
  name: string
  url: string
  countries: string[]
  carriers: string[]
  messages: number
}
```

### Panel Member Object
```typescript
interface PanelMember {
  id: number
  name: string
  role: 'Leader' | 'Sub Leader' | 'Lead Generator'
  photo: string
  monthlyData: MonthlyData[]
}
```

### Monthly Data Object
```typescript
interface MonthlyData {
  month: string
  datesWorked: number
  workingHours: number
  payout: number
  totalPaid: number
  payDate: string
}
```

## 🔮 Future Enhancements

- [ ] Real-time data updates
- [ ] Advanced analytics dashboard
- [ ] User authentication system
- [ ] API integration
- [ ] Data visualization charts
- [ ] Bulk import/export functionality
- [ ] Advanced filtering and sorting
- [ ] Dark mode support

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

**Built with ❤️ using Next.js, React, and TailwindCSS**
