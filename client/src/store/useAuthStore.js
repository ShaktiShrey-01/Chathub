import { create } from 'zustand'
import { axiosInstance } from '../lib/axios.js'
import toast from 'react-hot-toast'
import { io } from 'socket.io-client'

const BACKEND_URL = 'https://real-time-chat-application-backend-hvgh.onrender.com'

export const useAuthStore = create((set, get) => ({
    authUser: null,
    isSigningUp: false,
    isLoggingIn: false,
    isUpdatingProfile: false,
    onlineUsers: [],
    socket: null,

    isCheckingAuth: true,
    _isCheckingAuthInProgress: false,

    checkAuth: async () => {
        // Prevent multiple simultaneous auth checks
        const currentState = get();
        if (currentState._isCheckingAuthInProgress) {
            return;
        }
        
        set({ isCheckingAuth: true, _isCheckingAuthInProgress: true });
        try {
            const response = await axiosInstance.get('/auth/check');
            set({ authUser: response.data });
            get().connectSocket();
        } catch (error) {
            console.error('Auth check error:', error);
            // Set authUser to null if unauthorized (401) or any error occurs
            // On initial load, authUser is already null, so this ensures proper state
            set({ authUser: null });
        } finally {
            set({ isCheckingAuth: false, _isCheckingAuthInProgress: false });
        }
    },

    signup: async (data) =>{
        set({ isSigningUp: true });
        try {
            const response = await axiosInstance.post('/auth/signup', data);
            set({ authUser: response.data});
            toast.success('Account created successfully');
            get().connectSocket();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Signup failed');
        } finally {
            set({ isSigningUp: false });
        }
    },
    logout: async () => {
        try {
            await axiosInstance.post('/auth/logout');
            set({ authUser: null });
            toast.success('Logged out successfully');
            get().disconnectSocket();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to logout');
        }
    },
    
    login: async (data) =>{
        set({ isLoggingIn: true });
        try {
            const response = await axiosInstance.post('/auth/login', data);
            set({ authUser: response.data });
            toast.success('Logged in successfully');
            get().connectSocket();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            set({ isLoggingIn: false });
        }
    },
    
    updateProfile: async (data) => {
        set({ isUpdatingProfile: true });
        try {
            const response = await axiosInstance.put('/auth/update-profile', data);
            const updatedUser = response.data;
            set({ authUser: updatedUser });
            toast.success('Profile updated successfully');
            
            // Refresh users list to show updated profile pic in sidebar and chat
            // Access useChatStore via getState to avoid circular dependency
            try {
                const { useChatStore } = await import('./useChatStore');
                const chatStore = useChatStore.getState();
                if (chatStore.getUsers) {
                    // Refresh the users list from server
                    chatStore.getUsers();
                }
            } catch (importError) {
                // Silently fail if chatStore is not available
                console.warn('Could not refresh chat store:', importError);
            }
            
            return updatedUser;
        } catch (error) {
            const errorMessage = error.response?.data?.message || error.message || 'Failed to update profile';
            console.error('Update profile error:', error);
            toast.error(errorMessage);
            throw error;
        } finally {
            set({ isUpdatingProfile: false });
        }
    },

    connectSocket: () => {
        const { authUser, socket } = get();
        if (!authUser) return;
        
        // If socket already exists and is connected, don't create a new one
        if (socket?.connected) return;
        
        // Disconnect existing socket if it exists but isn't connected
        if (socket) {
            socket.removeAllListeners();
            socket.disconnect();
        }
    
        const newSocket = io(BACKEND_URL, {
          query: {
            userId: authUser._id,
          },
        });
    
        set({ socket: newSocket });
    
        newSocket.on("getOnlineUsers", (userIds) => {
          set({ onlineUsers: userIds });
        });
      },
      disconnectSocket: () => {
        if (get().socket?.connected) get().socket.disconnect();
      },

}));