import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
    users: [],
    messages: [],
    selectedUser: null,
    isMessagesLoading: false,
    isUsersLoading: false,
    typingUsers: {}, // Map of userId -> boolean to track who is typing

    getUsers: async () => {
        // Don't show loading if we're just refreshing
        const wasEmpty = get().users.length === 0;
        if (wasEmpty) {
            set({ isUsersLoading: true });
        }
        try {
            const response = await axiosInstance.get("/messages/users");
            set({ users: response.data });
        } catch (error) {
            toast.error("Failed to fetch users");
        }
        finally {
            if (wasEmpty) {
                set({ isUsersLoading: false });
            }
        }
    },

    getMessages: async (userId) => {
        set({ isMessagesLoading: true });
        try {
            const response = await axiosInstance.get(`/messages/${userId}`);
            set({ messages: response.data });
            
            // Update unread count locally for the selected user (set to 0 since messages are now read)
            set((state) => {
                const updatedUsers = state.users.map(user => {
                    if (String(user._id) === String(userId)) {
                        return { ...user, unreadCount: 0 };
                    }
                    return user;
                });
                return { users: updatedUsers };
            });
        } catch (error) {
            toast.error("Failed to fetch messages");
        }
        finally {
            set({ isMessagesLoading: false });
        }
    },

    markMessagesAsRead: async (userId) => {
        try {
            await axiosInstance.put(`/messages/read/${userId}`);
        } catch (error) {
            // Silently fail - not critical if this fails
            console.error("Failed to mark messages as read:", error);
        }
    },
    sendMessage: async (message) => {
        try {
            const state = get();
            if (!state.selectedUser?._id) {
                toast.error("No user selected");
                return;
            }
            const response = await axiosInstance.post(`/messages/send/${state.selectedUser._id}`, message);
            // Add message to local state immediately for instant UI update
            // The socket will also receive it, but we check for duplicates
            set((state) => {
                const messageExists = state.messages.some(msg => msg._id === response.data._id);
                if (!messageExists) {
                    return { messages: [...state.messages, response.data] };
                }
                return state;
            });
            
            // Update users list locally to reorder without full reload
            set((state) => {
                if (!state.users || state.users.length === 0) return state;
                
                const updatedUsers = [...state.users];
                const selectedUserIndex = updatedUsers.findIndex(u => String(u._id) === String(state.selectedUser._id));
                
                if (selectedUserIndex !== -1) {
                    // Create new object to avoid mutation
                    const updatedSelectedUser = {
                        ...updatedUsers[selectedUserIndex],
                        latestMessage: {
                            text: response.data.text,
                            image: response.data.image,
                            createdAt: response.data.createdAt
                        }
                    };
                    
                    // Remove user from current position and add to top
                    updatedUsers.splice(selectedUserIndex, 1);
                    updatedUsers.unshift(updatedSelectedUser);
                    
                    return { users: updatedUsers };
                }
                
                return state;
            });
        } catch (error) {
            console.error("Send message error:", error);
            toast.error(error.response?.data?.message || "Failed to send message");
            throw error;
        }
    },

    subscribeToMessages: () => {
        const { authUser, socket } = useAuthStore.getState();
        
        if (!authUser) {
            return;
        }

        // Wait for socket to be available and connected
        if (!socket) {
            // Retry after a short delay if socket is not available yet
            setTimeout(() => {
                get().subscribeToMessages();
            }, 100);
            return;
        }

        if (!socket.connected) {
            // Wait for socket to connect
            socket.once('connect', () => {
                get().subscribeToMessages();
            });
            return;
        }

        // Remove any existing listeners to prevent duplicates
        socket.off("newMessage");
        socket.off("typing");
        socket.off("stopTyping");
        socket.off("messageStatusUpdate");
        socket.off("messagesRead");

        // Listen for typing events
        socket.on("typing", (data) => {
            const { senderId } = data;
            set((state) => ({
                typingUsers: {
                    ...state.typingUsers,
                    [senderId]: true
                }
            }));

            // Auto-stop typing after 3 seconds if no stopTyping event is received
            setTimeout(() => {
                set((state) => {
                    const newTypingUsers = { ...state.typingUsers };
                    delete newTypingUsers[senderId];
                    return { typingUsers: newTypingUsers };
                });
            }, 3000);
        });

        socket.on("stopTyping", (data) => {
            const { senderId } = data;
            set((state) => {
                const newTypingUsers = { ...state.typingUsers };
                delete newTypingUsers[senderId];
                return { typingUsers: newTypingUsers };
            });
        });

        // Listen for message status updates
        socket.on("messageStatusUpdate", (statusUpdate) => {
            const { messageId, status } = statusUpdate;
            set((state) => ({
                messages: state.messages.map(msg =>
                    String(msg._id) === String(messageId)
                        ? { ...msg, status }
                        : msg
                )
            }));
        });

        // Listen for messages read event (bulk update)
        socket.on("messagesRead", (data) => {
            const { readerId, senderId } = data;
            const currentAuthUser = useAuthStore.getState().authUser;
            if (!currentAuthUser) return;

            // If current user is the sender, update all messages sent to this reader as read
            if (String(currentAuthUser._id) === String(senderId)) {
                set((state) => ({
                    messages: state.messages.map(msg =>
                        String(msg.senderId) === String(senderId) && String(msg.receiverId) === String(readerId)
                            ? { ...msg, status: "read" }
                            : msg
                    )
                }));
            }
        });

        socket.on("newMessage", (newMessage) => {
            const currentState = get();
            const currentSelectedUser = currentState.selectedUser;
            const currentAuthUser = useAuthStore.getState().authUser;
            
            if (!currentAuthUser) {
                return;
            }
            
            // Convert IDs to strings for consistent comparison (MongoDB ObjectIds)
            const senderId = String(newMessage.senderId);
            const receiverId = String(newMessage.receiverId);
            const currentUserId = String(currentAuthUser._id);
            
            // Update users list locally to reorder without full reload (works for ALL messages)
            set((state) => {
                if (!state.users || state.users.length === 0) {
                    // If users list is empty, fetch from server
                    setTimeout(() => get().getUsers(), 100);
                    return state;
                }
                
                const updatedUsers = [...state.users];
                const senderUserIndex = updatedUsers.findIndex(u => String(u._id) === senderId);
                
                if (senderUserIndex !== -1) {
                    const senderUser = { ...updatedUsers[senderUserIndex] };
                    
                    // Update latest message
                    senderUser.latestMessage = {
                        text: newMessage.text,
                        image: newMessage.image,
                        createdAt: newMessage.createdAt
                    };
                    
                    // Update unread count if message is to current user and sender is not the selected user
                    if (receiverId === currentUserId) {
                        if (String(currentSelectedUser?._id) !== senderId) {
                            // Message is unread (not from selected user)
                            senderUser.unreadCount = (senderUser.unreadCount || 0) + 1;
                        } else {
                            // Message is from selected user, ensure unread count is 0
                            senderUser.unreadCount = 0;
                        }
                    }
                    
                    // Remove user from current position and add to top (reorder immediately like WhatsApp)
                    updatedUsers.splice(senderUserIndex, 1);
                    updatedUsers.unshift(senderUser);
                    
                    return { users: updatedUsers };
                } else {
                    // If sender not in list, fetch from server (shouldn't happen normally)
                    setTimeout(() => get().getUsers(), 100);
                    return state;
                }
            });
            
            // If a user is selected, check if message is part of the conversation
            if (currentSelectedUser) {
                const selectedUserId = String(currentSelectedUser._id);
                const isFromSelectedUser = senderId === selectedUserId && receiverId === currentUserId;
                const isToSelectedUser = senderId === currentUserId && receiverId === selectedUserId;
                
                // Only add if it's a message in the current conversation
                if (isFromSelectedUser || isToSelectedUser) {
                    // Check if message already exists to prevent duplicates
                    const messageExists = currentState.messages.some(msg => String(msg._id) === String(newMessage._id));
                    if (!messageExists) {
                        set({ messages: [...currentState.messages, newMessage] });
                        
                        // If message is from selected user to current user, mark it as read in database
                        if (isFromSelectedUser) {
                            // Mark messages as read in database immediately (like WhatsApp)
                            get().markMessagesAsRead(selectedUserId);
                        }
                    }
                }
            }
        });
    },

    unsubscribeFromMessages: () => {
        const socket = useAuthStore.getState().socket;
        if (socket && socket.connected) {
            socket.off("newMessage");
            socket.off("typing");
            socket.off("stopTyping");
            socket.off("messageStatusUpdate");
            socket.off("messagesRead");
        }
    },


    setSelectedUser: (selectedUser) => set({ selectedUser }),

    emitTyping: (receiverId) => {
        const { socket } = useAuthStore.getState();
        if (socket && socket.connected) {
            socket.emit("typing", { receiverId });
        }
    },

    emitStopTyping: (receiverId) => {
        const { socket } = useAuthStore.getState();
        if (socket && socket.connected) {
            socket.emit("stopTyping", { receiverId });
        }
    },

}));