    const userModel=require("../models/user.model")
    const jwt=require("jsonwebtoken")
    const tokenBlackListModel=require("../models/blackList.model")

// we are checking  token is valid ,so we proceed to creating an account 

    async function authMiddleware(req,res,next) {

        const token=req.cookies.token || req.authorization?.split("")[1]

        if(!token){
            return res.status(401).json({
                message:"unauthorized access,token is invalid"
            })

        }
        const  isBlackListed=await tokenBlackListModel.findOne({token})
        if(isBlackListed){
            return  res.status(401).json({
                message:"Unauthorized acces ,token is invalid "
            })
        }

        try{

            const decoded=jwt.verify(token,process.env.JWT_SECRETKEY)
            const user=await userModel.findById(decoded.userId)

        req.user=user;
     
        next()
        }

        catch(err){
            return res.status(401).json({
                message:"unauthorized access,token is invalid"
            })
        }


        
    }


    async function systemauthMiddleware(req,res,next){
        const token=req.cookies.token || req.authorization?.split("")[1]

        if(!token){
            return res.status(401).json({
                message:"unauthorized access,token is invalid "
            })

        }

        const  isBlackListed=await tokenBlackListModel.findOne({token})
        if(isBlackListed){
            return  res.status(401).json({
                message:"Unauthorized acces ,token is invalid "
            })
        }

        try{

            const decoded=jwt.verify(token,process.env.JWT_SECRETKEY)
            const systemUser=await userModel.findById(decoded.userId).select("+systemUser")
            if(!systemUser){ 
                return res.status(403).json({
                    message:"forbidden acces ,system user not found"

                })


            }
            req.user=systemUser

     
     
        return next()
        }

        catch(err){
            console.log(err)
            return res.status(401).json({
                message:"unauthorized access,token is invalid ",
                
            })
        }
    }

    module.exports={
        authMiddleware,
        systemauthMiddleware
    }