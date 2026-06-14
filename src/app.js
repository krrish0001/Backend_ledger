const express =require("express")
const app=express()
require("dotenv").config
const authRoute=require("./routes/auth.route")
const accountRoute=require("./routes/account.route")
const TransactionRoutes=require("../src/routes/transaction.route")

const cookieParser = require('cookie-parser');
app.use(cookieParser())

app.use(express())

app.use(express.json())

app.get("/",(req,res)=>{
    res.send("Ledger Service is up and running")

})

app.use("/api/auth",authRoute)
app.use("/api/account",accountRoute)
app.use("/api/transaction",TransactionRoutes)




module.exports=app




