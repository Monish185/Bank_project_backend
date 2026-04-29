const User = require("../models/user");
const jwt = require('jsonwebtoken')
const BlacklistedToken = require('../models/blacklist')


const authMiddleware = async (req,res,next) => {
    const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ","")

    if(!token){
        return res.status(401).json({message: "Unauthorized"})
    }

    const isBlackListed = await BlacklistedToken.findOne({token: token})

    if(isBlackListed){
        return res.status(401).json({message: "Unauthorized access, token is invalid"})
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)
        const user = await User.findById(decoded.userId)
        if(!user){
            return res.status(401).json({message: "Unauthorized"})
        }

        req.user = user
        next()

    } catch (error) {
        return res.status(401).json({message: "Invalid token"})
    }
}

const authsystemUserMiddleware = async(req,res,next) => {
    const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ","")

    if(!token){
        return res.status(401).json({message: "Unauthorized"})
    }

    const isBlackListed = await BlacklistedToken.findOne({token: token})

    if(isBlackListed){
        return res.status(401).json({message: "Unauthorized access, token is invalid"})
    }

    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)
        const user = await User.findById(decoded.userId).select("+systemUser")
        if(!user || !user.systemUser){
            return res.status(401).json({message: "Unauthorized"})
        }



        req.user = user
        return next()

    } catch (error) {
        return res.status(401).json({message: "Invalid token"})
    }
}

module.exports = {authMiddleware,authsystemUserMiddleware};