const express=require("express")
  const router=express.Router()
  const   authMiddleware=require("../middlewares/auth.middleware")
  const accountcontroller=require("../controllers/account.controller")
  const createTransactionControlller=require("../controllers/transaction.controller")


  router.post("/",authMiddleware.authMiddleware,accountcontroller.createAccountcontroller)
  router.get("/",authMiddleware.authMiddleware,accountcontroller.getUserAccountController)
  router.get("/balance/:accountId",authMiddleware.authMiddleware,accountcontroller.getAccountBalancecontroller)

  
  






  


  module.exports=router