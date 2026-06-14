const Router=require("express")
 
  const TransactionRoutes=Router()
  const   authMiddleware=require("../middlewares/auth.middleware")
  
  const TransactionControlller=require("../controllers/transaction.controller")


  TransactionRoutes.post("/",authMiddleware.authMiddleware,TransactionControlller.createTransactionControlller)
  
  

  TransactionRoutes.post("/system/initial-fund",authMiddleware.systemauthMiddleware,TransactionControlller.createIntialFundTransactions)





  


  module.exports=TransactionRoutes
