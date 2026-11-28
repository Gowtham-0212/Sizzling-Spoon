import { hashPass } from "../services/hashPassword.js"
import { User } from "../model/userModel.js"

export const signUp = 
    async (req,res,next) =>{
        try{

            const {username, password, email} = req.body
            if(!username || !password)
                return res.status(400).json({msg:'Both fields are REQUIRED.'}) 
            const pass = hashPass(password)
            const taken = await User.findOne({username:username.trim()})
            if(taken)
                return res.status(400).json({msg:'Username already taken.'}) 
            const user = await User.create({
                username,
                password:pass,
                email,
                role:'user' })
            res.json({msg:`Successfully saved ur data ${user.username}.`})

        }catch(err){
            if (err.code === 11000) 
                return res.status(409).json({ msg: "That email is already registered." })     
            return res.json(err)    
        }
    }


export const login = 
    async (req,res,next) =>{
        res.json({msg:`Hello ${req.user.username}. Welcome Back...`})
}


export const logout = (req,res,next) =>{
    if(!req.user)
        return res.json({msg:'Login first to logout.'})

    req.logout(
        (err)=> { 
            if(err)
                return next(err)
            return res.json({msg:'Logout Successfull.'})
         }
    )
}