# School Fee Management System

A comprehensive web-based application for managing school fees, payments, and administration across multiple schools.

## 🚀 Features

### Student Portal
- **Multi-School Support**: Students can select their school and log in
- **Fee Management**: View pending fees, payment history, and fee structures
- **Secure Payments**: Integrated with Razorpay payment gateway
- **Dashboard**: Clean overview of all fee-related information
- **Receipt Generation**: Automatic receipt generation for successful payments

### Admin Portal
- **School Administration**: Manage students, fee structures, and payments
- **Fee Structure Management**: Create, update, and delete fee structures with automatic assignment
- **Student Management**: Add, edit, and manage student records
- **Payment Gateway Configuration**: Configure Razorpay settings per school
- **Reports & Analytics**: View payment reports and analytics
- **Role-Based Access**: Multiple admin roles (Super Admin, Admin, Fee Manager, Accountant)

### Technical Features
- **Multi-Tenant Architecture**: Complete data isolation between schools
- **Secure Authentication**: JWT-based authentication for both students and admins
- **Encrypted Data Storage**: Payment gateway credentials stored with AES-256-CBC encryption
- **Responsive Design**: Modern, mobile-friendly UI with styled-components
- **Real-time Notifications**: Toast notifications for user feedback

## 🛠️ Technology Stack

### Frontend
- **React 18** with functional components and hooks
- **Styled Components** for component styling
- **React Router** for navigation
- **Axios** for API calls
- **useReducer** for state management
- **Razorpay Checkout** for payment processing

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcrypt** for password hashing
- **Razorpay SDK** for payment processing
- **crypto** for data encryption

### Database
- **MongoDB Atlas** for cloud database hosting
- **Mongoose** for object modeling and validation

## 📁 Project Structure

```
Fee-App/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── admin/       # Admin portal components
│   │   │   ├── auth/        # Authentication components
│   │   │   ├── dashboard/   # Student dashboard
│   │   │   └── payment/     # Payment components
│   │   ├── context/         # React context providers
│   │   └── utils/           # Utility functions
│   └── public/              # Static assets
├── backend/                 # Node.js backend application
│   ├── routes/              # API route handlers
│   ├── models/              # Mongoose models
│   ├── middleware/          # Express middleware
│   ├── utils/               # Utility functions
│   ├── config/              # Configuration files
│   └── services/            # Business logic services
└── docs/                    # Documentation files
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- Razorpay account (for payment processing)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd Fee-App
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Configuration

1. **Backend Environment Setup**
   ```bash
   cd backend
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=7d
   ENCRYPTION_KEY=your_32_character_encryption_key
   FRONTEND_URL=http://localhost:3000
   ```

2. **Frontend Environment Setup**
   ```bash
   cd frontend
   cp .env.example .env
   ```
   
   Update `.env` with:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm start
   ```
   The backend will run on `http://localhost:5000`

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm start
   ```
   The frontend will run on `http://localhost:3000`

3. **Seed the database (optional)**
   ```bash
   cd backend
   node seed.js          # Seed schools and students
   node seed-admin.js    # Seed admin users
   ```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Student registration
- `POST /api/auth/login` - Student login
- `POST /api/auth/logout` - Student logout
- `GET /api/auth/me` - Get current student profile

### Admin Authentication
- `POST /api/admin/auth/register` - Admin registration
- `POST /api/admin/auth/login` - Admin login
- `POST /api/admin/auth/logout` - Admin logout
- `GET /api/admin/auth/me` - Get current admin profile

### Schools
- `GET /api/schools` - Get all schools
- `GET /api/schools/:identifier` - Get school by code or ID

### Fees
- `GET /api/fees/dashboard` - Get student fee dashboard
- `GET /api/fees/pending` - Get pending fees
- `GET /api/fees/history` - Get payment history

### Payments
- `POST /api/payments/create-order` - Create payment order
- `POST /api/payments/verify` - Verify payment
- `POST /api/payments/failure` - Handle payment failure

### Admin Routes
- `GET /api/admin/fee-structures` - Get fee structures
- `POST /api/admin/fee-structures` - Create fee structure
- `PATCH /api/admin/fee-structures/:id` - Update fee structure
- `DELETE /api/admin/fee-structures/:id` - Delete fee structure
- `GET /api/admin/students` - Get students
- `POST /api/admin/students` - Create student

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for password security
- **Data Encryption**: AES-256-CBC for sensitive payment data
- **School Isolation**: Complete data separation between schools
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configured for frontend domain

## 🏗️ Database Schema

### Key Models
- **School**: Multi-tenant school information
- **Student**: Student records with school association
- **Admin**: Administrative users with role-based permissions
- **FeeStructure**: Fee definitions for different classes
- **StudentFees**: Individual fee assignments
- **Payment**: Payment transaction records
- **RazorpayOrder**: Payment order tracking

## 📝 Payment Integration

The system integrates with Razorpay for secure payment processing:

1. **Order Creation**: Backend creates Razorpay orders
2. **Payment Processing**: Frontend handles Razorpay checkout
3. **Verification**: Backend verifies payment signatures
4. **Receipt Generation**: Automatic receipt creation

Each school can configure their own Razorpay credentials for isolated payment processing.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Email: [your-email@domain.com]

## 🙏 Acknowledgments

- Razorpay for payment gateway services
- MongoDB Atlas for database hosting
- React community for excellent documentation and tools