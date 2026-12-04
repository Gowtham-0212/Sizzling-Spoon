import 'dotenv/config'
import express from 'express'
import routes from './routes/route.js'
import mongoose from 'mongoose'
import passport from '../src/validation/authenticate.js'
import session from 'express-session'
import cors from 'cors'
import path from 'path'

const app = express()
app.use(express.json())
app.set("trust proxy", 1);

const PORT = process.env.PORT || 3000
const MONGO_URI = process.env.MONGO_URI
const SESSION_SECRET = process.env.SESSION_SECRET
const FRONTEND_URL = process.env.FRONTEND_URL

app.use("/uploads", express.static(path.resolve("uploads")));

app.use(cors({
  origin:"https://sizzling-spoon1.onrender.com",
  credentials: true
}));


app.use( 
    session({
        secret:SESSION_SECRET,
        resave:false,
        saveUninitialized:false,
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            } })
)

app.use(passport.initialize())
app.use(passport.session())

app.use(routes)

mongoose.connect(MONGO_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection failed:', err))

app.listen(PORT,()=>{
    console.log(`Server is Listening on port.`)
})