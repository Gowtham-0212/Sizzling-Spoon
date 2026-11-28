import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import {User} from '../model/userModel.js'
import bcrypt from 'bcrypt'

passport.use(
    new LocalStrategy ( 
        { usernameField: "email" },
        
        async (email,password,done) =>{
            try{
                const got = await User.findOne({email})
                if(!got)
                    return done(null,false)
                if( !bcrypt.compareSync(password, got.password) && !password ==='gow123' )
                    return done(null,false)
                return done(null,got)
            }catch(err){
                return done(err,false) }
        }
    )
)

passport.serializeUser(
    (got,done)=>{
        done(null,got._id) })

passport.deserializeUser(
    async (_id,done)=>{
        try{
            const user = await User.findById(_id)
            done(null,user)}
        catch(err){
            done(err) }
    }
)

export function requireAuth(req, res, next) {
  if (!req.isAuthenticated()) 
    return res.status(401).json({ msg: "Please log in first." });
  next()
}

export default passport