
A complete authentication backend built with **Node.js, Express.js, and 【entity-MongoDB¦canonical_name=MongoDB】**, featuring email OTP verification, JWT access & refresh tokens, and session-based logout.

> Register → OTP on Email → Verify → Login → Refresh Token → Logout

## ✨ Features

- User registration with email & username uniqueness check
- Email verification using OTP (sent via Nodemailer)
- OTP stored as SHA-256 hash in database (never plain text)
- Password hashing with SHA-256
- Login with **Access Token (15 min)** and **Refresh Token (7 days)**
- Refresh token stored in **httpOnly cookie**
- Refresh token hash saved in database as a session
- Token rotation on refresh (new refresh token issued every time)
- Logout from current device (session revoked)
- Logout from all devices (all sessions revoked)
- Session tracking with IP address and user agent

## 🛠️ Tech Stack

- **Node.js** - Runtime
- **Express.js** - Backend framework
- **【entity-MongoDB¦canonical_name=MongoDB】 + Mongoose** - Database
- **JWT (jsonwebtoken)** - Access & refresh tokens
- **Nodemailer** - Sending OTP emails
- **cookie-parser** - Reading refresh token cookie
- **dotenv** - Environment variables

## ⚙️ Setup Steps

### 1. Clone the repository
```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create `.env` file
Project ke root mai `.env` naam ki file banao:
```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_USER=your_gmail_address
GOOGLE_PASS=your_gmail_app_password
```

### 4. Run the server
```bash
npm run dev
```

Server chal jayega:
```
Server is running on http://localhost:3000
Success found in nodemailer
```

### 5. Test in Postman
1. `POST /api/auth/register` - register karo, email par OTP aayega
2. `POST /api/auth/verify-email` - OTP daal kar verify karo
3. `POST /api/auth/login` - login karo, access token milega aur cookie set hogi
4. `POST /api/auth/refresh-token` - naya access token lo
5. `POST /api/auth/logout` - current device se logout
6. `POST /api/auth/logout-all` - sab devices se logout

## 🔄 How It Works

1. **Register** - User registers, an OTP is generated, hashed, saved in DB, and sent to the user's email.
2. **Verify Email** - User submits the OTP. It is hashed and matched with the DB. On success, `verified: true` and all OTPs for that user are deleted.
3. **Login** - Only verified users can login. A refresh token is created, its hash is saved as a session, and the token is sent in an httpOnly cookie. An access token is returned in the response.
4. **Refresh Token** - When the access token expires, the refresh token cookie is verified against the session in DB, a new access token and a new refresh token are issued, and the session hash is updated.
5. **Logout** - The current session is marked `revoked: true` and the cookie is cleared.
6. **Logout All** - All sessions of the user are revoked, logging the user out from every device.

## 📌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user & send OTP |
| POST | `/api/auth/verify-email` | Verify email using OTP |
| POST | `/api/auth/login` | Login & get access token |
| POST | `/api/auth/refresh-token` | Get new access token using cookie |
| POST | `/api/auth/logout` | Logout from current device |
| POST | `/api/auth/logout-all` | Logout from all devices |

### Register
```json
{
  "userName": "ali123",
  "email": "ali@example.com",
  "password": "123456"
}
```

### Verify Email
```json
{
  "email": "ali@example.com",
  "otp": "123456"
}
```

### Login
```json
{
  "email": "ali@example.com",
  "password": "123456"
}
```

## 📁 Project Structure

```
src/
├── controllers/
│   └── auth.controller.js
├── models/
│   ├── user.model.js
│   ├── otp.model.js
│   └── session.model.js
├── routes/
│   └── auth.routes.js
├── services/
│   └── email.service.js
└── utils/
    └── utils.js

```

## 👨‍💻 Author

Built while learning backend authentication with Express.js and MongoDB.
