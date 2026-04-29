const User = require("../models/user");
const jwt = require('jsonwebtoken')
const emailService = require("../services/email.service")
const BlacklistedToken = require("../models/blacklist")

const userRegister = async (req,res) => {
    const {email, name, password} = req.body;

    if(!email || !name || !password){
        return res.status(400).json({message: "All fields are required"})
    }

    try{
        const userExists = await User.findOne({email: email})
        
        if(userExists){
            return res.status(422).json({message: "User already exists"})
        }

        const user = await User.create({
            email,
            name,
            password
        })

        const token = jwt.sign({userId: user._id},process.env.JWT_SECRET_KEY, {expiresIn: "1h"})
        res.cookie("token",token)
        
        res.status(201).json({user:{
            id: user._id,
            email: user.email,
            name: user.name
        },
         token
        })

        try{
            await emailService.sendRegisterEmail(user.email, user.name)
        }catch(error){
            console.error("Can't send mail",error)
        }
    } catch (error) {
        res.status(500).json({message: "Internal server error",error: error.message})
    }
}

const userLogin = async (req,res) => {
    const {email, password} = req.body;

    if(!email || !password){
        return res.status(400).json({message: "All fields are required"})
    }

    try{
        const user = await User.findOne({email}).select("+password")
        if(!user){
            return res.status(401).json({message: "Invalid credentials"})
        }

        const isMatch = await user.comparePassword(password)
        if(!isMatch){
            return res.status(401).json({message: "Invalid credentials"})
        }

        const token = jwt.sign({userId: user._id},process.env.JWT_SECRET_KEY, {expiresIn: "1h"})
        res.cookie("token",token)
        res.status(200).json({user:{
            id: user._id,
            email: user.email,
            name: user.name
        },
         token
        })

        try{
            await emailService.sendLoginEmail(user.email, user.name)
        }catch(error){
            console.error("Can't send mail",error)
        }
    } catch (error) {
        res.status(500).json({message: "Internal server error",error: error.message})
    }
}

const userLogout = async (req,res) => {
    const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ","")

    if(!token){
        return res.status(200).json({message: "User already logged out"})
    }

    res.clearCookie("token")

    await BlacklistedToken.create({
        token: token
    })

    return res.status(200).json({
        message: "User Logged Out Successfully"
    })
}

module.exports = {
    userRegister,
    userLogin,
    userLogout
}