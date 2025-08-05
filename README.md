# QCash - Digital Wallet System API

A secure and scalable digital wallet system API inspired by bKash/Nagad, built with Node.js, Express, TypeScript, and MongoDB. This system enables users to perform digital transactions, agents to provide cash services, and administrators to manage the platform.

## 🚀 Features

### User Features
- **Account Management**
  - Register and login with phone number
  - Secure password-based authentication
  - Auto wallet creation with ৳50 initial balance
- **Transaction Capabilities**
  - Add money to wallet through bank account
  - Send money to other users
  - Withdraw through agents
  - View personal transaction history

### Agent Features
- **Account Management**
  - Register and login with phone number
- **Service Provision**
  - Cash-in: Add money to user wallets
  - Cash-out: Process user withdrawals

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

```bash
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
```

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```env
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
```

## 📁 Project Structure

```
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
```

Sure! Here's a more polished and well-structured version of your `README.md` API documentation with better formatting, headers, and code blocks for readability:

---

## 📌 API Endpoints

### 🔐 Authentication

#### ✅ Register (User or Agent)

`POST /api/v1/user/register`

```json
{
  "phone": "+8801712345678",
  "password": "Secure123!@#",
  "name": "John Doe",
  "role": "USER" // or "AGENT"
}
```

#### 🔑 Login

`POST /api/v1/auth/login`

```json
{
  "phone": "+8801712345678",
  "password": "Secure123!@#"
}
```

---

### 👤 User Operations

#### 💳 Add Money

`POST /api/v1/user/wallet/add`

```json
{
  "bankAccount": "1234567890",
  "amount": 1000
}
```

#### 💸 Send Money

`POST /api/v1/user/wallet/send`

```json
{
  "toNumber": "+8801712345678",
  "amount": 500
}
```

#### 🏧 Withdraw Money

`POST /api/v1/user/wallets/withdraw`

```json
{
  "agentNumber": "+8801712345678",
  "amount": 1000
}
```

#### 📄 View Transactions

`GET /api/v1/user/transactions/me`

---

### 🧑‍💼 Agent Operations

#### 💰 Cash In (To User)

`POST /api/v1/agent/agent/cash-in`

```json
{
  "userPhone": "+8801712345678",
  "amount": 1000
}
```

#### 💵 Cash Out (From User)

`POST /api/v1/agent/cash-out`

```json
{
  "userPhone": "+8801712345678",
  "amount": 1000
}
```

---

## 🗃️ Database Models

### 👥 User Model

```ts
interface IUser {
  _id?: Types.ObjectId;
  name: string;
  email?: string;
  phone: string;
  password: string;
  picture?: string;
  role: Role; // "USER" | "AGENT" | "ADMIN"
  status: Status; // "ACTIVE" | "PENDING" | "BLOCKED"
  isVerified?: boolean;
  transactions?: Types.ObjectId[];
}
```

---

### 💼 Wallet Model

```ts
interface IWallet {
  userId: Types.ObjectId;
  balance: number;
  status: WalletStatus; // "ACTIVE" | "BLOCKED"
}
```

---

### 🔁 Transaction Model

```ts
interface ITransaction {
  _id: Types.ObjectId;
  from?: Types.ObjectId;       // Sender (optional)
  to?: Types.ObjectId;         // Receiver (optional)
  type: TransactionType;       // "ADD_MONEY" | "SEND" | "WITHDRAW" | "CASH_IN" | "CASH_OUT"
  amount: number;
  status: TransactionStatus;   // "PENDING" | "COMPLETE" | "REVERSED"
  initiator: Types.ObjectId;   // Who triggered it
  fee?: number;
  commission?: number;
}
```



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


### Example Test Flow

1. Register a new user
2. Login to get JWT token
3. Add money to wallet
4. Send money to another user
5. View transaction history

