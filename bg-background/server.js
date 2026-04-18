import express from 'express';
import cors from 'cors';
import connectDB from './MB/database.js';

import userRouter from './Routes/userRoutes.js';
import adminRouter from './Routes/adminRoutes.js'
import authRoutes from "./Routes/authRoutes.js"
import dotenv from 'dotenv';


dotenv.config()

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}))
 

await connectDB()
   
app.get("/",(req,res)=>{
    res.send("server is running")
})   
 

  
app.use("/uploads", express.static("uploads"));

app.use("/api/user",userRouter)

app.use("/api/auth", authRoutes)
app.use("/api/admin", adminRouter)


app.post("/" ,(req,res)   => {
    res.send('POST request us is running');
});


app.get("/about" , (req , res)  => {
res.send("about page");
})



let port = 3000;
app.listen(port,() =>{
console.log("server is running on this port ,",port )
})                                                                   