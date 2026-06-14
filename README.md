# Backend_ledger

# Backend_ledger
...existing code...

Backend_ledger is a Node.js + Express backend for a financial ledger application using MongoDB. It provides user authentication, JWT-based sessions, secure password hashing, RESTful APIs, and email notifications.

## Tech
- Node.js, Express
- MongoDB (Mongoose)
- JWT, bcrypt, nodemailer
- dotenv, cors

## Setup
1. Install dependencies:
   npm install
2. Create a .env file with required variables (see below).
3. Start the server:
   node server.js
   or for development:
   npx nodemon server.js

## Environment variables
- MONGODB_URI
- PORT
- JWT_SECRETKEY
- CLIENT_ID
- CLIENT_SECRET
- REFRESH_TOKEN
- EMAIL_USER

## Notes
- Ensure MongoDB Atlas access and OAuth credentials are configured before running.
- Add tests and
