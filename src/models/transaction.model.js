const mongoose=require("mongoose")



const transactionSchema=new mongoose.Schema({
    fromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Transaction must be associated with a from account"],
        index:true
    },
    toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Transaction must be associated with a from account"],
        index:true
    },
    status: {
        type: String,
        enum: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
        default: "PENDING"
    },
    amount:{
        type:Number,
        required:[true,"must required amount to proceed"],
        min:0
    
    },
    idempotencyKey:{
        type:String,
        index:true,
        required:true,
        unique:true
    }

})


const  transactionModel= mongoose.model("transaction",transactionSchema)


module.exports={
    transactionModel
}


