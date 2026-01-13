import cloudinary from "../lib/cloudinary.js"
import Message from "../models/message.model.js"
import User from "../models/user.model.js"
import { getReceiverSocketId } from "../lib/socket.js"
import { io } from "../lib/socket.js"
import { decryptMessage, encryptMessage } from "../lib/utils.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;

    const allUsers = await User.find({
      _id: { $ne: loggedInUserId }
    }).select("-password");

    const usersWithMessages = await Promise.all(
      allUsers.map(async (user) => {
        // Get latest message between logged in user and this user
        const latestMessage = await Message.findOne({
          $or: [
            { senderId: loggedInUserId, receiverId: user._id },
            { senderId: user._id, receiverId: loggedInUserId }
          ]
        })
          .sort({ createdAt: -1 })
          .limit(1);

        // Get unread message count - only count messages that were never delivered (receiver was offline)
        const unreadCount = await Message.countDocuments({
          senderId: user._id,
          receiverId: loggedInUserId,
          status: "sent"
        });

        const userObj = user.toObject();
        const { profilepic, ...restUserObj } = userObj;

        return {
          ...restUserObj,
          profilePic: userObj.profilepic || userObj.profilePic || "",
          latestMessage: latestMessage
            ? {
                text: latestMessage.text
                  ? decryptMessage(latestMessage.text)
                  : null,
                image: latestMessage.image,
                createdAt: latestMessage.createdAt
              }
            : null,
          unreadCount
        };
      })
    );

    // Sort users by latest message time
    usersWithMessages.sort((a, b) => {
      if (!a.latestMessage && !b.latestMessage) return 0;
      if (!a.latestMessage) return 1;
      if (!b.latestMessage) return -1;
      return (
        new Date(b.latestMessage.createdAt) -
        new Date(a.latestMessage.createdAt)
      );
    });

    res.status(200).json(usersWithMessages);

  } catch (error) {
    console.error("Error in getUsersForSidebar:", error);
    res.status(500).json({
      message: "Error occurred while fetching users for sidebar"
    });
  }
};


export const getMessages = async (req, res) => {
  try {
    const { id: oppositeUserId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: oppositeUserId },
        { senderId: oppositeUserId, receiverId: myId }
      ]
    }).sort({ createdAt: 1 });

    // 🔓 DECRYPT messages
    const decryptedMessages = messages.map(msg => ({
      ...msg._doc,
      text: msg.text ? decryptMessage(msg.text) : null,
    }));

    res.status(200).json(decryptedMessages);

  } catch (error) {
    res.status(500).json({ message: "Error occured while fetching chat b/w two users" });
  }
};


export const markMessagesAsRead = async (req, res) => {
    try {
        const {id: oppositeUserId} = req.params;
        const myId = req.user._id;

        // Mark all messages from this user as read (if they were delivered)
        await Message.updateMany(
            {
                senderId: oppositeUserId,
                receiverId: myId,
                status: { $in: ["sent", "delivered"] }
            },
            {
                status: "read"
            }
        );

        // Emit status update to sender
        const senderSocketId = getReceiverSocketId(oppositeUserId.toString());
        if (senderSocketId) {
            io.to(senderSocketId).emit("messagesRead", { readerId: myId, senderId: oppositeUserId });
        }

        res.status(200).json({ message: "Messages marked as read" });
    } catch (error) {
        console.error("Error in markMessagesAsRead:", error);
        res.status(500).json({ message: "Error occurred while marking messages as read" });
    }
}

export const updateMessageStatus = async (req, res) => {
    try {
        const { messageId, status } = req.body;
        const userId = req.user._id;

        // Validate status
        if (!["sent", "delivered", "read"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        // Update message status
        const updatedMessage = await Message.findByIdAndUpdate(
            messageId,
            { status },
            { new: true }
        );

        if (!updatedMessage) {
            return res.status(404).json({ message: "Message not found" });
        }

        // Emit status update to relevant users
        const receiverSocketId = getReceiverSocketId(updatedMessage.receiverId.toString());
        const senderSocketId = getReceiverSocketId(updatedMessage.senderId.toString());

        const statusUpdate = {
            messageId: updatedMessage._id,
            status,
            updatedAt: new Date()
        };

        if (receiverSocketId) {
            io.to(receiverSocketId).emit("messageStatusUpdate", statusUpdate);
        }
        if (senderSocketId) {
            io.to(senderSocketId).emit("messageStatusUpdate", statusUpdate);
        }

        res.status(200).json(updatedMessage);
    } catch (error) {
        console.error("Error in updateMessageStatus:", error);
        res.status(500).json({ message: "Error occurred while updating message status" });
    }
}

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    let imageUrl;
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    // 🔐 ENCRYPT message text
    const encryptedText = text ? encryptMessage(text) : null;

    const newMessage = new Message({
      senderId,
      receiverId,
      text: encryptedText,
      image: imageUrl,
      status: "sent",
    });

    await newMessage.save();

    // 🔓 DECRYPT before sending to frontend / socket
    const socketMessage = {
      ...newMessage._doc,
      text: newMessage.text ? decryptMessage(newMessage.text) : null,
    };

    res.status(201).json(socketMessage);

    // Emit to receiver and mark as delivered if online
    const receiverSocketId = getReceiverSocketId(receiverId.toString());
    if (receiverSocketId) {
      // Update status to delivered since receiver is online
      await Message.findByIdAndUpdate(newMessage._id, { status: "delivered" });
      io.to(receiverSocketId).emit("newMessage", socketMessage);
    }

    // Emit to sender (multi-tab)
    const senderSocketId = getReceiverSocketId(senderId.toString());
    if (senderSocketId) {
      io.to(senderSocketId).emit("newMessage", socketMessage);
    }

  } catch (error) {
    res.status(500).json({ message: "Error occured in sendMessage controller" });
  }
};


