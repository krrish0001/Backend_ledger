const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt=require("bcryptjs")
const emailService=require("../services/email.service")
const tokenBlackListModel=require("../models/blackList.model")


async function userRegisterController(req,res){

    const {email,password,name}=req.body

    const isExists=await userModel.findOne({
        email:email
    })

    if(isExists){
        return res.status(422).json({messgae:"User is already registerd with this email",status:"failed"})
    }

    const hash=await bcrypt.hash(password,10)
    const user=await userModel.create({
        name,email,password:hash
    })

    const token=jwt.sign({userId:user._id},process.env.JWT_SECRETKEY,{expiresIn:"3d"})

    res.cookie("token",token)

   

    res.status(201).json({message:"user registered",user:{
        _id:user._id,
        email:user.email,
        name:user.name
    },token
})

await emailService.sendRegistrationEmail(user.email,user.name)


}

async function userLoginController(req,res){
    const {email,password}=req.body

    const user=await userModel.findOne({email}) .select("+password");

    if(!user){
        return res.status(401).json({message:"Invalid Email or Password 11 "})
    }
    

    const isValidPassword = await bcrypt.compare(
        
        password,
        user.password
    );
    if(!isValidPassword){
        return res.status(401).json({message:"Invalid Email or Password 22"})
    }


    const token=jwt.sign({userId:user._id},process.env.JWT_SECRETKEY,{expiresIn:"3day"})

    res.cookie("token",token)

    res.status(200).json({message:"user logged in succesfully",user:{
        _id:user._id,
        email:user.email,
        name:user.name
    },token
})

    


}

async function userLogoutController(req,res) {
    const  token=req.cookies.token || req.headers.authorization?.split("")[1]

    if(!token){
        return res.status(200).json({
            message:"user logout successfully"
        })
    }

    res.cookie("token","")

    await tokenBlackListModel.create({
        token:token
    })

    res.status(200).json({
        message:"user logout successfully"
    })
    
}


module.exports={ userRegisterController,userLoginController,userLogoutController}