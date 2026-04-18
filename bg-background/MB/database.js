import mongoose from "mongoose";
import dotenv from 'dotenv';
dotenv.config()

 const connectDB = async()=>{
    
    try {
       let conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log("mongodb connect success full",conn.connection.host)
    } catch (error) {
        console.log("mongodb connection failed",error.message)
        process.exit(1)
    }     
}
export default connectDB 

