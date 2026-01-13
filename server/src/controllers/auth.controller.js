import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs"

export const signup = async (req, res) => {
    const { email, fullName, password } = req.body;

    try {
        if (!email || !fullName || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters",
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            email,
            fullName,
            password: hashedPassword,
        });

        await newUser.save();

        generateToken(newUser._id, res);

        return res.status(201).json({
            _id: newUser._id,
            email: newUser.email,
            fullName: newUser.fullName,
            profilePic: newUser.profilepic || "",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({ message: "Invalid Credentials" })
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid Password" })
        }

        generateToken(user._id, res)

        return res.status(201).json({
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
            profilePic: user.profilepic || "",
        });

    } catch (error) {
        console.error("Error in login:", error);
        return res.status(500).json({ message: "Internal Server error" })
    }
};

export const logout = (req, res) => {
    try {
        res.cookie("jwt", "", { maxAge: 0 })
        return res.status(200).json({ message: "Logout successful" })

    } catch (error) {
        console.error("Error in logout:", error);
        return res.status(500).json({ message: "Internal Server error" })
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { profilePic } = req.body;
        const userId = req.user._id;


        if (!profilePic) {
            return res.status(400).json({ message: "Profile picture is required" })
        }

        // Validate that profilePic is a valid data URI
        if (!profilePic.startsWith('data:image/')) {
            return res.status(400).json({ message: "Invalid image format. Please provide a valid image file." })
        }

        // Check data URI size (base64 is ~33% larger than binary)
        const dataUriSize = Buffer.byteLength(profilePic, 'utf8');
        if (dataUriSize > 10 * 1024 * 1024) { // 10MB limit
            return res.status(400).json({ message: "Image too large. Please choose a smaller image." })
        }

        const uploadResponse = await cloudinary.uploader.upload(profilePic, {
            resource_type: "auto" // Changed from "image" to "auto" to handle data URIs better
        }).catch((uploadError) => {
            console.error("Cloudinary upload error:", uploadError.message);
            throw new Error(`Failed to upload image: ${uploadError.message || 'Cloudinary upload failed'}`);
        });

        if (!uploadResponse || !uploadResponse.secure_url) {
            throw new Error("Cloudinary did not return a valid image URL");
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { profilepic: uploadResponse.secure_url },
            { new: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            _id: updatedUser._id,
            email: updatedUser.email,
            fullName: updatedUser.fullName,
            profilePic: updatedUser.profilepic || "",
            createdAt: updatedUser.createdAt
        });

    } catch (error) {
        console.error("Error in updateProfile:", error);
        
        // Return more specific error messages
        if (error.message.includes("Cloudinary") || error.message.includes("upload")) {
            return res.status(500).json({ 
                message: error.message || "Failed to upload image. Please check your Cloudinary configuration or try again."
            });
        }
        
        return res.status(500).json({ 
            message: error.message || "Internal Server Error"
        })
    }
}

export const checkAuth= async (req,res)=>{
    try {
        const user = req.user;
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
            profilePic: user.profilepic || user.profilePic || "",
            createdAt: user.createdAt
        })
    } catch (error) {
        console.error("Error in checkAuth:", error);
        res.status(500).json({message:"Error occured in Check Auth controller"})
    }
}

