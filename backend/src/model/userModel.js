import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username:{ type:String, required:true, unique:true, trim: true },
    password:{ type:String, required:true },
    role: { type:String, default:"user" },
    email: { type:String, required:true,unique:true }
}, { versionKey: false })

export const User = mongoose.model('User', userSchema, 'Users', { versionKey: false })