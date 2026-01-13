import express from "express";

import dotenv from 'dotenv';

import { connectDB } from "./lib/db.js";

import cookieparser from 'cookie-parser'

import cors from 'cors';

import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import {app,server} from "./lib/socket.js";


dotenv.config();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieparser())
app.use(cors({
    origin: "https://real-time-chat-application-frontend-jckw.onrender.com",
    credentials: true
})) 

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

app.use("/", (req, res) => {
    res.send("Backend is working");
})

const PORT = process.env.PORT;

server.listen(PORT, () => {
    console.log("Server is running at:" + PORT);
    connectDB();
});