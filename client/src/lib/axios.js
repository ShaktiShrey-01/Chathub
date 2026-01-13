import axios from 'axios'

export const axiosInstance = axios.create({
    baseURL: 'https://real-time-chat-application-backend-hvgh.onrender.com/api',
    withCredentials: true,
})