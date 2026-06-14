const accountModel = require("../models/account.model");
const {transactionModel}=require("../models/transaction.model")
const {ledgerModel}=require("../models/ledger.model")
const emailService=require("../services/email.service")
const authMiddleware=require("../middlewares/auth.middleware")
const mongoose=require("mongoose")


// async function createTransactionControlller(req,res) {
//      const{fromAccount,toAccount,amount,idempotencyKey}=req.body;
     

//      if(!fromAccount|| !toAccount|| !amount|| !idempotencyKey){
//         return  res.status(400).json({
//             message:"all fields are required to proceed forward"
//         })
//     }

//         const fromUserAccount= await accountModel.findOne({
//             _id:fromAccount
//         })
//         const toUserAccount= await accountModel.findOne({
//             _id:toAccount
//         })

//         if(!fromUserAccount|| !toUserAccount){
//             return res.status(400).json({
//                 message:"invalid fromAccount or toAccount"
//             })
//         }

//         const isTransactionAlreadyExists=await transactionModel.findOne({
//             idempotencyKey:idempotencyKey
//         })
//         if(isTransactionAlreadyExists){
//             if(isTransactionAlreadyExists.status=="COMPLETED"){
//                 return res.status(200).json({message:"transaction already processed",transaction:isTransactionAlreadyExists})
//             }
//             if(isTransactionAlreadyExists.status=="PENDING"){
//                 return res.status(200).json({message:"transaction is still processing",transaction:isTransactionAlreadyExists})
//             }
//             if(isTransactionAlreadyExists.status=="FAILED"){
//                 return res.status(500).json({message:"transaction processing failed ",transaction:isTransactionAlreadyExists})
//             }
//             if(isTransactionAlreadyExists.status=="REVERSED"){
//                 return res.status(500).json({message:"transaction were reversed please retry ",transaction:isTransactionAlreadyExists})
//             }
        
//      }

//      if(fromUserAccount.status!="ACTIVE" || toUserAccount.status!="ACTIVE"){
//         return res.status(400).json({message:"fromUserAccount or toUserAccount must be ACTIVE to process transaction"})
//      }

// // derive sender balance form ledger 

//      const balance=await fromUserAccount.getBalance()

//      if(balance<amount){
//         return res.status(400).json({
//             message:`INSUFFIECIENT BALANCE ,YOUR BALANCE IS ${balance},REQUESTED AMOUNT IS ${amount}`
//         })
//      }

//     //  create transaction(pending)
//     console.log("session start 1")
//     const session=await mongoose.startSession()
//     session.startTransaction()
    

   
//     console.log("session transaction 2")
//     const transaction=await transactionModel.create({
//         fromAccount,
//         toAccount,
//         amount,
//         idempotencyKey,
//         status:"PENDING"

//     },{session})
    
//     console.log("session credit ledger 3")
//     const creditLedgerEntry=await ledgerModel.create({
//         account:toAccount,
//         amount:amount,
//         transaction:transaction._id,
//         type:"CREDIT"


//     },{session})
//     console.log("session debit ledger 4")
//     const debitLedgerEntry=await ledgerModel.create({
//         account:fromAccount,
//         amount:amount,
//         transaction:transaction._id,
//         type:"DEBIT"


//     },{session})

//     console.log("session  completed 5")
//     transaction.status ="COMPLETED"
//     await transaction.save({session})

//     await session.commitTransaction()
//     session.endSession()

//     // send  transaction completed
//     //  email 
//     // userEmail,
//     // name,
//     // transactionId,
//     // amount
//     await emailService.sendTransactionCompletedEmail(req.user.email,req.user.name,toAccount,amount)
//         return res.status(201).json({
//             message:"Transaction completed succesfully",
//             transaction:transaction
//         })
//     }

async function createTransactionControlller(req, res) {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "all fields are required to proceed forward"
        });
    }

    try {
        const fromUserAccount = await accountModel.findById(fromAccount);
        const toUserAccount = await accountModel.findById(toAccount);

        if (!fromUserAccount || !toUserAccount) {
            return res.status(400).json({
                message: "invalid fromAccount or toAccount"
            });
        }

        const isTransactionAlreadyExists = await transactionModel.findOne({
            idempotencyKey
        });

        if (isTransactionAlreadyExists) {
            if (isTransactionAlreadyExists.status === "COMPLETED") {
                return res.status(200).json({
                    message: "transaction already processed",
                    transaction: isTransactionAlreadyExists
                });
            }

            if (isTransactionAlreadyExists.status === "PENDING") {
                return res.status(200).json({
                    message: "transaction is still processing",
                    transaction: isTransactionAlreadyExists
                });
            }

            if (isTransactionAlreadyExists.status === "FAILED") {
                return res.status(500).json({
                    message: "transaction processing failed",
                    transaction: isTransactionAlreadyExists
                });
            }

            if (isTransactionAlreadyExists.status === "REVERSED") {
                return res.status(500).json({
                    message: "transaction was reversed, please retry",
                    transaction: isTransactionAlreadyExists
                });
            }
        }

        if (
            fromUserAccount.status !== "ACTIVE" ||
            toUserAccount.status !== "ACTIVE"
        ) {
            return res.status(400).json({
                message: "fromUserAccount and toUserAccount must be ACTIVE"
            });
        }

        const balance = await fromUserAccount.getBalance();

        if (balance < amount) {
            return res.status(400).json({
                message: `INSUFFICIENT BALANCE. Your balance is ${balance}, requested amount is ${amount}`
            });
        }

        const session = await mongoose.startSession();

        try {
            session.startTransaction();

          

            const transaction = new transactionModel({
                fromAccount,
                toAccount,
                amount,
                idempotencyKey,
                status: "PENDING"
            });

            await transaction.save({ session });

           

            await ledgerModel.create(
                [{
                    account: fromAccount,
                    amount,
                    transaction: transaction._id,
                    type: "DEBIT"
                }],
                { session }
            );

            

            await ledgerModel.create(
                [{
                    account: toAccount,
                    amount,
                    transaction: transaction._id,
                    type: "CREDIT"
                }],
                { session }
            );

           

            transaction.status = "COMPLETED";

            await transaction.save({ session });

            
            await session.commitTransaction();

            

            try {
                

                await emailService.sendTransactionCompletedEmail(
                    req.user.email,
                    req.user.name,
                    transaction._id,
                    amount
                );

                
            } catch (emailErr) {
                
            }

            return res.status(201).json({
                message: "Transaction completed successfully",
                transaction
            });

        } catch (err) {

            if (session.inTransaction()) {
                await session.abortTransaction();
            }

            throw err;

        } finally {
            await session.endSession();
        }

    } catch (err) {
        

        return res.status(500).json({
            message: err.message
        });
    }
}

    // async function createIntialFundTransactions(req,res) {
    //     const {toAccount,amount,idempotencyKey}=req.body

    //     if(!toAccount || !amount ||!idempotencyKey){
    //         return res.status(400).json({
    //             message:"all fields are required i.e toAccount,amount,idempotencyKey"
    //         })
    //     }

    //     const toUserAccount=await accountModel.findOne({
    //         user:req.user._id
    //     })
    //     const fromUserAccount = await accountModel.findOne({
    //         user: req.user._id
    //     });
        

     


    //     if(!toUserAccount){
    //         return res.status(400).json({
    //             message:"system user not found"
    //         })
    //     }
        

    //     const session =await mongoose.startSession()
    //     session.startTransaction()

    //     const transaction=new transactionModel({
    //         fromAccount:fromUserAccount._id,
    //         toAccount,
    //         amount,
    //         idempotencyKey,
    //         status:"PENDING"
    //     })

     

    //     const debitLedgerEntry=await ledgerModel.create([{
    //         account:fromUserAccount,
    //         amount:amount,
    //         transaction:transaction._id,
    //         type:"DEBIT"

    //     }],{session}) 
    //     const creditLedgerEntry=await ledgerModel.create([{
    //         account:toAccount,
    //         amount:amount,
    //         transaction:transaction._id,
    //         type:"CREDIT"

    //     }],{session})

    //      transaction.status="COMPLETED"
    //      await transaction.save({session})
    //     await session.commitTransaction()
    //     session.endSession

    //     return res.status(201).json({
    //         message:"intial funds transaction completed succesfully",
    //         transaction:transaction
    //     })

    // }

    async function createIntialFundTransactions(req, res) {
        const { toAccount, amount, idempotencyKey } = req.body;
    
        if (!toAccount || !amount || !idempotencyKey) {
            return res.status(400).json({
                message: "all fields are required i.e toAccount, amount, idempotencyKey"
            });
        }
    
        try {
            // System user's account
            const fromUserAccount = await accountModel.findOne({
                user: req.user._id
            });
    
            if (!fromUserAccount) {
                return res.status(404).json({
                    message: "system user account not found"
                });
            }
    
            // Recipient account
            const toUserAccount = await accountModel.findById(toAccount);
    
            if (!toUserAccount) {
                return res.status(404).json({
                    message: "recipient account not found"
                });
            }
    
            // Idempotency check
            const existingTransaction = await transactionModel.findOne({
                idempotencyKey
            });
    
            if (existingTransaction) {
                return res.status(200).json({
                    message: "transaction already processed",
                    transaction: existingTransaction
                });
            }
    
            const session = await mongoose.startSession();
    
            try {
                session.startTransaction();
    
                const transaction = new transactionModel({
                    fromAccount: fromUserAccount._id,
                    toAccount: toUserAccount._id,
                    amount,
                    idempotencyKey,
                    status: "PENDING"
                });
    
                await transaction.save({ session });
    
                // Debit system account
                await ledgerModel.create(
                    [{
                        account: fromUserAccount._id,
                        amount,
                        transaction: transaction._id,
                        type: "DEBIT"
                    }],
                    { session }
                );
    
                // Credit recipient account
                await ledgerModel.create(
                    [{
                        account: toUserAccount._id,
                        amount,
                        transaction: transaction._id,
                        type: "CREDIT"
                    }],
                    { session }
                );
    
                transaction.status = "COMPLETED";
    
                await transaction.save({ session });
    
                await session.commitTransaction();
    
                return res.status(201).json({
                    message: "initial funds transaction completed successfully",
                    transaction
                });
    
            } catch (err) {
    
                if (session.inTransaction()) {
                    await session.abortTransaction();
                }
    
                throw err;
    
            } finally {
                await session.endSession();
            }
    
        } catch (err) {
            console.log(err);
    
            return res.status(500).json({
                message: err.message
            });
        }
    }


module.exports={createTransactionControlller,createIntialFundTransactions}