import { Server } from "socket.io";
import http from 'http'
import express from 'express'

const app = express()

const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: ['https://real-time-chat-application-frontend-jckw.onrender.com'],
        credentials: true
    }
})


export function getReceiverSocketId(userId) {
    return userSocketMap[userId];
  }

  
const userSocketMap = {};

io.on('connection', (socket) => {
    console.log('A user connected', socket.id)

    const userId = socket.handshake.query.userId;
    if (userId) {
        userSocketMap[userId] = socket.id;
    }
    // io.emit() is used to send events to all the connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on('disconnect', () => {
        console.log('A user disconnected', socket.id)

        // Find and remove the user from the map
        if (userId) {
            delete userSocketMap[userId];
        } else {
            // If userId wasn't set, find it by socket.id
            for (const [key, value] of Object.entries(userSocketMap)) {
                if (value === socket.id) {
                    delete userSocketMap[key];
                    break;
                }
            }
        }

        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    })

    socket.on('error', (error) => {
        console.error('Socket error:', error)
    })

    // Handle typing events
    socket.on('typing', (data) => {
        const { receiverId } = data;
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('typing', { senderId: userId });
        }
    })

    socket.on('stopTyping', (data) => {
        const { receiverId } = data;
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit('stopTyping', { senderId: userId });
        }
    })
})

export { io, server, app }