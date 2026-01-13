<<<<<<< HEAD
# Chathub
=======
💬 ChatHub- A Real Time Chat Application Using MERN Stack
<br><br>
A full-stack real-time chat application built using the MERN stack (MongoDB, Express.js, React, Node.js) with Socket.io for instant messaging and a modern, responsive UI.
<br><br>

✨ Features
<br><br>

🔴 Real-time messaging with Socket.io
<br>
🔐 User authentication (Signup / Login / Logout)
<br>
👥 Online & offline user status
<br>
📩 Unread message count with persistence
<br>
🔒 AES-encrypted messages stored in database
<br>
🖼️ Image sharing using Cloudinary
<br>
✍️ Typing indicators
<br>
✅ Message read status
<br>
🌗 Dark / Light theme support
<br>
📱 Fully responsive design
<br><br>

💬 ChatHub- A Real Time Chat Application Using MERN Stack

A full-stack real-time chat application built using the MERN stack (MongoDB, Express.js, React, Node.js) with Socket.io for instant messaging and a modern, responsive UI.

✨ Features

🔴 Real-time messaging with Socket.io
🔐 User authentication (Signup / Login / Logout)
👥 Online & offline user status
📩 Unread message count with persistence
🔒 AES-encrypted messages stored in database
🖼️ Image sharing using Cloudinary
✍️ Typing indicators
✅ Message read status
🌗 Dark / Light theme support
📱 Fully responsive design

🛠️ Tech Stack

🎨 Frontend

React (Vite)
Tailwind CSS
<br>
DaisyUI
<br>
Zustand
<br>
Socket.io Client
<br>
Axios
<br><br>

⚙️ Backend
<br><br>

Node.js
<br>
Express.js
<br>
MongoDB & Mongoose
<br>
Socket.io
<br>
JWT Authentication
<br>
bcryptjs
<br>
CryptoJS
<br>
Cloudinary
<br><br>


🔐 Environment Variables

Create a .env file inside the server folder:

MONGODB_URI=your_mongodb_uri
<br>
PORT=5000
<br>
JWT_SECRET=your_jwt_secret
<br>
MESSAGE_SECRET=your_message_encryption_key
<br>
NODE_ENV=development
<br>

CLOUDINARY_NAME=your_cloudinary_name
<br>
CLOUDINARY_API_KEY=your_cloudinary_api_key
<br>
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
<br><br>

🔐 Security Implementation
<br>

Passwords hashed using bcrypt
<br>
Authentication handled via JWT
<br>
Messages encrypted using AES (CryptoJS) before storing in DB
<br>
Secure cookies & protected routes
<br>
Input validation and sanitization
<br>
CORS configuration
<br>

📌 Key Concepts Implemented
<br>

🔄 Real-Time Communication
<br>
WebSocket connections using Socket.io
<br>
Instant message updates
<br>
Live typing indicators
<br>
Real-time user presence tracking
<br><br>
📩 Unread Message Logic
<br>
Unread count increases only when receiver is offline
<br>
Count persists after page refresh
<br>
Automatically resets when messages are opened
<br>

Create a .env file inside the server folder:

MONGODB_URI=your_mongodb_uri
<br>
PORT=5000
<br>
JWT_SECRET=your_jwt_secret
<br>
MESSAGE_SECRET=your_message_encryption_key
<br>
NODE_ENV=development
<br>

CLOUDINARY_NAME=your_cloudinary_name
<br>
CLOUDINARY_API_KEY=your_cloudinary_api_key
<br>
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
<br><br>


🔐 Security Implementation
<br>

Passwords hashed using bcrypt
<br>
Authentication handled via JWT
<br>
Messages encrypted using AES (CryptoJS) before storing in DB
<br>
Secure cookies & protected routes
<br>
Input validation and sanitization
<br>
CORS configuration
<br>

📌 Key Concepts Implemented
<br>

🔄 Real-Time Communication
<br>
WebSocket connections using Socket.io
<br>
Instant message updates
<br>
Live typing indicators
<br>
Real-time user presence tracking
<br><br>
📩 Unread Message Logic
<br>
Unread count increases only when receiver is offline
<br>
Count persists after page refresh
<br>
Automatically resets when messages are opened
<br>
>>>>>>> 11d5dea (Initial project commit)
