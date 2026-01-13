import mongoose from "mongoose"

export const connectDB = async()=>{
    try{
        mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB is connected");
    }
    catch(err){
        console.log("Database Not Connected");
    }
};