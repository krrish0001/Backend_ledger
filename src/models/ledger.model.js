const mongoose=require("mongoose")


const ledgerSchema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"transaction",
        index:true,
        immutable:true,
        required:true

    },
    amount:{
        type:Number,
        required:[true,"amount is required for creating ledger entry"],
        min:0
    
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"transaction",
        index:true,
        immutable:true,
        required:[true,"ledger must be associated with transaction "]

    },
    type:{
        type:String,
        enum:{
            values:["CREDIT","DEBIT"],
            message:"type can be CREDIT OR DEBIT"
        },
        required:[true,"ledger type is required"],
        immutable:true
    }

})


function preventLedgerModification(){
    throw new Error("ledger entries are immutable and cannot be modified or deleted")
}

ledgerSchema.pre('findOneAndDelete',preventLedgerModification)
ledgerSchema.pre('findOneAndUpdate',preventLedgerModification)
ledgerSchema.pre('deleteOne',preventLedgerModification)
ledgerSchema.pre('deleteMany',preventLedgerModification)
ledgerSchema.pre('remove',preventLedgerModification)
ledgerSchema.pre('updateOne',preventLedgerModification)
ledgerSchema.pre('findOneAndDelete',preventLedgerModification)
ledgerSchema.pre('findOneAndReplace',preventLedgerModification)

const ledgerModel=mongoose.model("ledger",ledgerSchema)


module.exports={
    ledgerModel
}