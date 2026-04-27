import express from "express";
import cors from "cors"
import dotenv from 'dotenv';
import { clerkMiddleware, requireAuth } from '@clerk/express'
import aiRouter from "./routes/airoutes.js";
import userRouter from "./routes/userroutes.js";
import cloudinary from "./configs/cloudinary.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares //
app.use(cors());
app.use(clerkMiddleware())
app.use(express.json())

app.get('/', (req, res) => {
    res.send("server is live")
})

app.use(requireAuth());

app.use('/api/ai', aiRouter)
app.use('/api/user', userRouter)

app.listen(PORT, (req, res) => {
    console.log(`Server is running on Port ${PORT}`)
})