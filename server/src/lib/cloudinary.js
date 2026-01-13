import { v2 as cloudinary } from 'cloudinary'
import { config } from 'dotenv'

config();

const cloudinaryConfig = {
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
};

if (!cloudinaryConfig.cloud_name || !cloudinaryConfig.api_key || !cloudinaryConfig.api_secret) {
    console.warn("Warning: Cloudinary environment variables are not fully configured. Image uploads may fail.");
}

cloudinary.config(cloudinaryConfig);

export default cloudinary;