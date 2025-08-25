# Admin System Documentation

## Overview

The School Fee Collection Platform now includes both backend APIs and a **React-based Admin Dashboard UI** that allows school administrators to:

- **Login to Admin Portal** - Secure authentication for administrators
- **Manage Fee Structures** - Create, edit, and delete fee types with visual cards
- **View Students** - Search and filter student records with detailed information
- **Generate Reports** - View collection analytics with charts and summaries
- **Dashboard Overview** - Quick metrics and action buttons for common tasks

## How to Access Admin UI

### From Student Portal
1. Go to the student portal (localhost:3001)
2. Click **"Admin Portal"** link in the top navigation
3. You'll be redirected to the admin login page

### Admin Login Process
1. **Select School** from dropdown (GVIS, SMCS, or BFA)
2. **Enter Admin Credentials**:
   - Email: `admin@gvis.edu` (or smcs/bfa)
   - Password: `AdminPass2024!@#`
3. Click **"Sign In to Admin Portal"**
4. You'll be taken to the admin dashboard

## Admin Dashboard Features

### 🏠 Dashboard Overview
- **Key Metrics**: Total students, fees assigned, collection rates
- **Quick Actions**: Create fee structures, manage students, send reminders
- **Recent Activity**: Timeline of important events

### 💰 Fee Structure Management
- **Visual Cards**: Each fee structure displayed as an interactive card
- **Filters**: Filter by academic year, fee type, class, and status
- **Create New**: Modal form to create fee structures
- **Edit/Delete**: Action buttons on each card
- **Color Coding**: Different colors for different fee types

### 👥 Student Management
- **Search Bar**: Search by name, email, student ID, or roll number
- **Filters**: Filter by class, section, and status
- **Student Table**: Organized view with all student details
- **Status Badges**: Visual indicators for active/inactive students

### 📈 Reports & Analytics
- **Summary Cards**: Total assigned, collected, pending amounts
- **Collection Rate**: Percentage-based performance metrics
- **Fee Type Breakdown**: Performance by individual fee types
- **Progress Bars**: Visual representation of collection rates
- **Export Options**: Generate reports for different time periods

## Admin Authentication

### Admin Login Credentials

For each school, there's a super admin account:

- **GVIS**: `admin@gvis.edu` / `AdminPass2024!@#`
- **SMCS**: `admin@smcs.edu` / `AdminPass2024!@#`  
- **BFA**: `admin@bfa.edu` / `AdminPass2024!@#`

### Admin Roles

1. **super_admin** - Full access to all features
2. **admin** - Manage students, fees, view payments, generate reports
3. **fee_manager** - Manage fees and view payments only
4. **accountant** - View payments and generate reports only

## API Endpoints

### Important Note

**Temporary Authentication**: For now, admin routes require the school's MongoDB ObjectId in the `X-School-Id` header instead of full JWT authentication. This is a temporary measure for testing. In production, you would use the admin JWT token.

To get a school's ObjectId, you can:
1. Query the schools API: `GET /api/schools`
2. Use the `_id` field from the response

### Admin Authentication

```http
POST /api/admin/auth/login
Content-Type: application/json

{
  "schoolCode": "GVIS",
  "email": "admin@gvis.edu", 
  "password": "AdminPass2024!@#"
}
```

### Fee Structure Management

#### Get All Fee Structures
```http
GET /api/admin/fee-structures
X-School-Id: <school_object_id>
```

#### Create Fee Structure
```http
POST /api/admin/fee-structures
X-School-Id: <school_object_id>
Content-Type: application/json

{
  "feeType": "tuition",
  "feeTitle": "Monthly Tuition Fee",
  "description": "Monthly tuition fee for students",
  "amount": 5000,
  "class": ["10", "11", "12"],
  "academicYear": "2024-25",
  "frequency": "monthly",
  "dueDate": "2024-09-15T00:00:00.000Z",
  "lateFeePenalty": 200,
  "lateFeeType": "fixed",
  "gracePeriodDays": 5,
  "isMandatory": true
}
```

#### Update Fee Structure
```http
PATCH /api/admin/fee-structures/:id
X-School-Id: <school_object_id>
```

#### Delete Fee Structure
```http
DELETE /api/admin/fee-structures/:id
X-School-Id: <school_object_id>
```

### Student Management

#### Get All Students
```http
GET /api/admin/students?class=10&section=A&search=john
X-School-Id: <school_object_id>
```

#### Get Student Details
```http
GET /api/admin/students/:id
X-School-Id: <school_object_id>
```

### Fee Assignment

#### Assign Fees to Students
```http
POST /api/admin/assign-fees
X-School-Id: <school_object_id>
Content-Type: application/json

{
  "feeStructureId": "<fee_structure_id>",
  "studentIds": ["<student_id_1>", "<student_id_2>"],
  "customDueDate": "2024-10-15T00:00:00.000Z"
}
```

### Reports

#### Fee Collection Summary
```http
GET /api/admin/reports/fee-summary?academicYear=2024-25&month=2024-09
X-School-Id: <school_object_id>
```

## Sample Fee Structures Created

For each school, the following fee structures have been created:

1. **Tuition Fee - Term 1** (₹15,000)
   - Classes: 10, 11, 12
   - Frequency: Quarterly
   - Due: Oct 15, 2024

2. **Library Fee** (₹2,000)
   - Classes: 10, 11, 12
   - Frequency: Yearly
   - Due: Sep 30, 2024

3. **Lab Fee - Science** (₹3,000)
   - Classes: 11, 12 (Science students)
   - Frequency: Yearly
   - Due: Oct 1, 2024

4. **Sports Fee** (₹1,500)
   - Classes: 10, 11, 12
   - Frequency: Yearly
   - Optional fee

5. **Examination Fee** (₹2,500)
   - Classes: 10, 12 (Board exam students)
   - Frequency: One-time
   - Due: Dec 1, 2024

## Fee Types Available

- `tuition` - Regular tuition fees
- `library` - Library maintenance fees
- `laboratory` - Lab usage fees
- `sports` - Sports and games fees
- `transport` - Transportation fees
- `exam` - Examination fees
- `development` - Development fees
- `computer` - Computer lab fees
- `activity` - Extra-curricular activity fees
- `other` - Other miscellaneous fees

## Workflow

1. **Admin Login** - Authenticate with school credentials
2. **Create Fee Structures** - Define fees for different classes
3. **Assign Fees** - Assign specific fees to students
4. **Monitor Collections** - Track payments and generate reports
5. **Manage Students** - View student details and fee status

## Security Features

- JWT-based authentication
- School-specific data isolation
- Role-based permissions
- Password hashing with bcrypt
- CORS protection

## Next Steps

To implement a frontend admin panel:

1. Create admin login page
2. Build fee structure management interface
3. Create student management dashboard
4. Implement fee assignment workflow
5. Add reporting and analytics views

The backend API is fully functional and ready for frontend integration!