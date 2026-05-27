# FinFlow Banking - Modern Fintech Banking Web App

A comprehensive modern American fintech banking web application inspired by Capital One, built with React, Node.js, Express, and PostgreSQL.

## Features

### 🏦 Core Banking Features
- **User Authentication**: Secure signup/login with JWT tokens
- **Multiple Accounts**: Support for checking, savings, and money market accounts
- **Account Management**: View balances, account details, and transaction history
- **Debit/Credit Cards**: Create and manage multiple cards with status controls
- **Money Transfers**: Transfer funds between accounts with real-time balance updates
- **Transaction History**: Detailed transaction logs with filtering and search
- **Notifications**: Real-time alerts for transactions and account activities
- **Security Alerts**: Monitor suspicious activities and login attempts

### 🎨 User Interface
- **Responsive Design**: Mobile-first design that works on all devices
- **Dark Blue & White Theme**: Professional fintech color scheme
- **Smooth Animations**: Modern UI with fluid transitions
- **Dashboard**: Comprehensive account overview with key metrics
- **Profile Management**: Update personal information and security settings
- **Settings Page**: Manage preferences and security options

### 🔒 Security
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Protected Routes**: All sensitive endpoints require authentication
- **Encrypted Sensitive Data**: Card numbers and CVV encryption
- **CORS Protection**: Cross-origin request handling
- **Environment Variables**: Secure configuration management

### 💾 Database
- **PostgreSQL**: Robust relational database
- **Comprehensive Schema**: Tables for users, accounts, cards, transactions, notifications
- **Indexes**: Performance optimization with strategic indexing
- **Transaction Support**: ACID compliance for financial operations

## Project Structure

```
fintech-banking-app/
├── server/
│   ├── index.js                 # Express server entry point
│   ├── db.js                    # Database connection and helpers
│   ├── auth.js                  # Authentication utilities
│   ├── schema.sql               # Database schema
│   ├── seed.js                  # Demo data seeding
│   └── routes/
│       ├── users.js             # User authentication and profile
│       ├── accounts.js          # Account management
│       ├── transactions.js      # Transaction operations
│       ├── cards.js             # Card management
│       └── notifications.js     # Notification management
├── client/
│   ├── src/
│   │   ├── pages/               # React page components
│   │   ├── components/          # Reusable components
│   │   ├── hooks/               # Custom React hooks
│   │   ├── contexts/            # React contexts
│   │   ├── lib/                 # Utility functions
│   │   ├── App.tsx              # Main app component
│   │   └── main.tsx             # React entry point
│   └── index.html               # HTML template
├── .env.example                 # Environment variables template
├── package.json                 # Project dependencies
└── README.md                    # This file
```

## Prerequisites

- Node.js 18+ and npm/pnpm
- PostgreSQL 12+ (or use in-memory SQLite for development)
- Git

## Installation

### 1. Clone and Setup

```bash
cd /home/ubuntu/fintech-banking-app
npm install
cd client && npm install && cd ..
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/fintech_banking
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_super_secret_key_here
```

### 3. Initialize Database

```bash
npm run migrate
npm run seed
```

This will:
- Create all database tables and indexes
- Populate demo data with 3 test users
- Create sample accounts, cards, and transactions

### 4. Start Development Server

```bash
npm run dev
```

This starts both the backend (port 3001) and frontend (port 5173) concurrently.

## Demo Credentials

After seeding, use these credentials to login:

| Email | Password |
|-------|----------|
| demo@finflow.com | DemoPassword123! |
| sarah@finflow.com | DemoPassword123! |
| michael@finflow.com | DemoPassword123! |

## API Endpoints

### Authentication
- `POST /api/users/signup` - Create new account
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update profile (protected)
- `POST /api/users/change-password` - Change password (protected)

### Accounts
- `GET /api/accounts` - List user accounts (protected)
- `GET /api/accounts/:accountId` - Get account details (protected)
- `POST /api/accounts` - Create new account (protected)
- `PUT /api/accounts/:accountId` - Update account (protected)

### Transactions
- `GET /api/transactions` - List all transactions (protected)
- `GET /api/transactions/account/:accountId` - List account transactions (protected)
- `POST /api/transactions/transfer` - Transfer between accounts (protected)
- `POST /api/transactions/record` - Record external transaction (protected)

### Cards
- `GET /api/cards` - List user cards (protected)
- `GET /api/cards/:cardId` - Get card details (protected)
- `POST /api/cards` - Create new card (protected)
- `PUT /api/cards/:cardId/status` - Update card status (protected)
- `PUT /api/cards/:cardId/primary` - Set primary card (protected)

### Notifications
- `GET /api/notifications` - List notifications (protected)
- `GET /api/notifications/unread-count` - Get unread count (protected)
- `PUT /api/notifications/:notificationId/read` - Mark as read (protected)
- `PUT /api/notifications/mark-all-read` - Mark all as read (protected)
- `DELETE /api/notifications/:notificationId` - Delete notification (protected)

## Development

### Frontend Development

```bash
cd client
npm run dev
```

Frontend runs on `http://localhost:5173`

### Backend Development

```bash
npm run dev:server
```

Backend runs on `http://localhost:3001`

### Database Management

View database:
```bash
psql -U fintech_user -d fintech_banking
```

Reset database:
```bash
npm run seed
```

## Production Deployment

### 1. Build Frontend

```bash
cd client
npm run build
```

### 2. Set Environment Variables

```bash
export NODE_ENV=production
export DATABASE_URL=postgresql://user:password@host:5432/fintech_banking
export JWT_SECRET=your_production_secret_key
export FRONTEND_URL=https://yourdomain.com
```

### 3. Start Server

```bash
npm start
```

Server will serve the built frontend and API from the same port.

### Deployment Platforms

- **Render**: Deploy with PostgreSQL add-on
- **Railway**: Full-stack deployment with database
- **Heroku**: Classic Node.js + PostgreSQL deployment
- **AWS**: EC2 + RDS for production scale
- **DigitalOcean**: App Platform with managed database

## Security Considerations

### For Production:
1. **Change JWT_SECRET** to a strong random value
2. **Enable HTTPS** for all traffic
3. **Use environment variables** for all secrets
4. **Implement rate limiting** on authentication endpoints
5. **Add CSRF protection** to sensitive operations
6. **Enable two-factor authentication** (2FA)
7. **Regular security audits** and dependency updates
8. **Database backups** and disaster recovery
9. **Monitor for suspicious activities** and anomalies
10. **Implement proper logging** and monitoring

## Technology Stack

### Backend
- **Express.js**: Web framework
- **Node.js**: JavaScript runtime
- **PostgreSQL**: Relational database
- **JWT**: Authentication tokens
- **bcryptjs**: Password hashing
- **CORS**: Cross-origin requests

### Frontend
- **React 19**: UI framework
- **TypeScript**: Type safety
- **Tailwind CSS 4**: Styling
- **Vite**: Build tool
- **Wouter**: Client-side routing
- **Shadcn/ui**: Component library
- **Framer Motion**: Animations

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

## Roadmap

- [ ] Two-factor authentication (2FA)
- [ ] Biometric authentication
- [ ] Bill pay functionality
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and spending insights
- [ ] Investment accounts and trading
- [ ] Cryptocurrency integration
- [ ] API for third-party integrations
- [ ] Multi-currency support
- [ ] Real-time notifications with WebSockets

## Disclaimer

This is a demo application for educational purposes. It is not a real banking application and should not be used for actual financial transactions. Always use official banking applications for real financial operations.
