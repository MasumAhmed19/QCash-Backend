# QCash - Digital Wallet System API

A secure and scalable digital wallet system API inspired by bKash/Nagad, built with Node.js, Express, TypeScript, and MongoDB. This system enables users to perform digital transactions, agents to provide cash services, and administrators to manage the platform.

## 🚀 Features

### User Features
- **Account Management**
  - Register and login with phone number
  - Secure password-based authentication
  - Auto wallet creation with ৳50 initial balance
- **Transaction Capabilities**
  - Add money to wallet
  - Send money to other users
  - Withdraw through agents
  - View personal transaction history

### Agent Features
- **Service Provision**
  - Cash-in: Add money to user wallets
  - Cash-out: Process user withdrawals
- **Business Tools**
  - View transaction history
  - Track commissions

### Admin Features
- **Platform Management**
  - User and agent oversight
  - Wallet status control
  - Transaction monitoring
  - System security maintenance

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **Security**: bcrypt
- **Validation**: Zod
- **Status Codes**: http-status-codes

## 📦 Installation

\`\`\`bash
# Clone the repository
git clone https://github.com/MasumAhmed19/QCash-Backend.git

# Navigate to project directory
cd QCash-Backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start development server
npm run dev
\`\`\`

## 🔑 Environment Variables

Create a \`.env\` file in the root directory:

\`\`\`env
PORT=9000
DB_URI=mongodb://localhost:27017/qcash
NODE_ENV=development

# bcrypt
BCRYPT_SALT_ROUND=10

# JWT
JWT_ACCESS_SECRET=secret
JWT_ACCESS_EXPIRES=1d
JWT_REFRESH_SECRET=R_secret
JWT_REFRESH_EXPIRE=30d
\`\`\`

## 📁 Project Structure

\`\`\`
src/
├── app/
│   ├── config/
│   │   └── env.ts
│   ├── errorHelpers/
│   │   └── AppError.ts
│   ├── middlewares/
│   │   ├── checkAuth.ts
│   │   └── validateRequest.ts
│   ├── modules/
│   │   ├── user/
│   │   ├── wallet/
│   │   ├── transaction/
│   │   └── agent/
│   ├── routes/
│   │   └── index.ts
│   └── utils/
│       ├── catchAsync.ts
│       └── sendResponse.ts
├── app.ts
└── server.ts
\`\`\`

## 🔒 API Endpoints

### Authentication
\`\`\`typescript
// Register User/Agent
POST /api/auth/register
{
  "phone": "+8801712345678",
  "password": "Secure123!@#",
  "name": "John Doe",
  "role": "USER" // or "AGENT"
}

// Login
POST /api/auth/login
{
  "phone": "+8801712345678",
  "password": "Secure123!@#"
}
\`\`\`

### User Operations
\`\`\`typescript
// Add Money
POST /api/wallets/add
{
  "bankAccount": "1234567890",
  "amount": 1000
}

// Send Money
POST /api/wallets/send
{
  "toNumber": "+8801712345678",
  "amount": 500
}

// Withdraw Money
POST /api/wallets/withdraw
{
  "agentNumber": "+8801712345678",
  "amount": 1000
}

// View Transactions
GET /api/transactions/me
\`\`\`

### Agent Operations
\`\`\`typescript
// Cash In
POST /api/agent/cash-in
{
  "userPhone": "+8801712345678",
  "amount": 1000
}

// Cash Out
POST /api/agent/cash-out
{
  "userPhone": "+8801712345678",
  "amount": 1000
}
\`\`\`

## 📊 Database Models

### User Model
\`\`\`typescript
interface IUser {
    _id?: Types.ObjectId,
    name: string,
    email?: string,
    phone: string,
    password: string,
    picture?: string
    role: Role,
    status: Status,
    isVerified?: boolean,
    transactions?: Types.ObjectId[],
}
\`\`\`

### Wallet Model
\`\`\`typescript
interface IWallet {
    userId: Types.ObjectId,
    balance: number,
    status: WalletStatus,
}
\`\`\`

### Transaction Model
\`\`\`typescript
interface ITransaction {
    _id: Types.ObjectId,
    from?: Types.ObjectId,
    to?: Types.ObjectId,
    type: TransactionType,
    amount: Number,
    status: TransactionStatus,
    initiator: Types.ObjectId,
    fee?: number,
    commission?: number,
}
\`\`\`

## 🔐 Security Features

1. **Password Security**
   - Bcrypt hashing
   - Salt rounds configuration

2. **Authentication**
   - JWT-based token system
   - Role-based access control

3. **Transaction Security**
   - MongoDB transactions for data consistency
   - Balance validation
   - User verification checks

4. **Input Validation**
   - Zod schema validation
   - Request sanitization

## 🧪 Testing

### Using Postman

1. Import the collection: \`docs/QCash-API.postman_collection.json\`
2. Set up environment variables:
   - \`BASE_URL\`: \`http://localhost:9000\`
   - \`TOKEN\`: \`[your-jwt-token]\`

### Example Test Flow

1. Register a new user
2. Login to get JWT token
3. Add money to wallet
4. Send money to another user
5. View transaction history

## 🔄 Business Logic Highlights

- **Auto Wallet Creation**: New users get a wallet with ৳50 initial balance
- **Role Restrictions**: Strict role-based action control
- **Transaction Flow**: 
  1. Validate sender's balance
  2. Check recipient existence
  3. Process transaction in atomic operation
  4. Update both wallets
  5. Create transaction record

## 📝 Optional Enhancements

- [ ] Email verification system
- [ ] Two-factor authentication
- [ ] Transaction limits
- [ ] Agent commission system
- [ ] Automated testing suite
- [ ] Rate limiting
- [ ] API documentation with Swagger

## 👤 Author

Masum Ahmed
- GitHub: [@MasumAhmed19](https://github.com/MasumAhmed19)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/AmazingFeature\`)
3. Commit your changes (\`git commit -m 'Add some AmazingFeature'\`)
4. Push to the branch (\`git push origin feature/AmazingFeature\`)
5. Open a Pull Request

---

For detailed API documentation and additional information, please refer to our [Wiki](https://github.com/MasumAhmed19/QCash-Backend/wiki).

For support or questions, please [open an issue](https://github.com/MasumAhmed19/QCash-Backend/issues).
