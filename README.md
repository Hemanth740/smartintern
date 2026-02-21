# SB Foods - Role-Based Food Ordering Platform

A full-stack food ordering application with role-based access control for Admin, Restaurant Owners, and Customers.

## Tech Stack

- **Frontend**: React.js + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JWT tokens

## User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Manage users, approve restaurants, analytics dashboard |
| **Restaurant Owner** | Manage restaurant profile, menu items, view/update orders |
| **Customer** | Browse restaurants, place orders, track orders, leave reviews |

## Prerequisites

1. Node.js (v16+)
2. MongoDB (local or Atlas)

## Installation

### 1. Clone and Setup

```bash
# Navigate to project directory
cd sb-foods

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sb_foods
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
```

### 3. Start MongoDB

Make sure MongoDB is running:
```bash
# On Windows (if installed locally)
mongod

# Or use MongoDB Atlas connection string
```

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000` and backend on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user profile

### Restaurants
- `GET /api/restaurants` - List all approved restaurants
- `GET /api/restaurants/:id` - Get restaurant details
- `POST /api/restaurants` - Create restaurant (restaurant_owner/admin)
- `PUT /api/restaurants/:id` - Update restaurant
- `GET /api/restaurants/:id/menu` - Get restaurant menu

### Menu Items
- `GET /api/menu-items` - List menu items
- `POST /api/menu-items` - Add menu item (restaurant_owner)
- `PUT /api/menu-items/:id` - Update menu item
- `PUT /api/menu-items/:id/toggle-availability` - Toggle availability

### Orders
- `POST /api/orders` - Place order (customer)
- `GET /api/orders/my-orders` - Customer's orders
- `GET /api/orders/restaurant-orders` - Restaurant owner's orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id` - Update order status

### Reviews
- `POST /api/reviews` - Add review (customer)
- `GET /api/reviews/my-reviews` - Customer's reviews

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - List users
- `GET /api/admin/restaurants/pending` - Pending restaurant approvals
- `PUT /api/admin/restaurants/:id/approve` - Approve restaurant

## Testing the Application

### 1. Register Users

Create accounts for each role via `/register`:
- Admin account
- Restaurant Owner account
- Customer account

### 2. Restaurant Owner Flow
1. Login as Restaurant Owner
2. Create your restaurant profile
3. Add menu items
4. Approve restaurant (or ask admin)
5. View and manage incoming orders

### 3. Customer Flow
1. Login as Customer
2. Browse restaurants on homepage
3. View restaurant menu
4. Add items to cart
5. Place order
6. Track order status
7. Leave review after delivery

### 4. Admin Flow
1. Login as Admin
2. View dashboard statistics
3. Approve pending restaurants
4. Manage users (activate/deactivate)
5. Monitor all orders

## Project Structure

```
sb-foods/
├── backend/
│   ├── config/         # Database configuration
│   ├── controllers/    # Business logic
│   ├── middleware/      # Auth & role middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── server.js       # Entry point
│   └── .env            # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable components
│   │   ├── context/    # Auth context
│   │   ├── pages/      # Dashboard & page components
│   │   ├── services/    # API services
│   │   └── App.jsx     # Main app
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

## Features

- Role-based authentication (JWT)
- Restaurant browsing with search & filters
- Shopping cart functionality
- Order placement & tracking
- Restaurant menu management
- Order status management
- Review & rating system
- Admin dashboard with analytics

## License

MIT
