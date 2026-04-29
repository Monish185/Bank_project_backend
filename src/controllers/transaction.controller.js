const Transaction = require("../models/transaction")
const Account = require("../models/account")
const Ledger = require("../models/ledger");
const mongoose = require("mongoose");
const emailService = require("../services/email.service")


const createTransaction = async (req,res) => {
    const {fromAccount, toAccount, amount, idempotencyKey} = req.body;

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({message: "All fields are required"})
    }

    const fromacc = await Account.findOne({_id: fromAccount})
    if(!fromacc || fromacc.status !== "ACTIVE"){
        return res.status(400).json({message: "From Account does not exist or being closed or frozed by bank"})

    }
    const toacc = await Account.findOne({_id: toAccount})
    if(!toacc ||toacc.status !== "ACTIVE"){
        return res.status(400).json({message: "To Account does not exist or being closed or frozed by bank"})

    }

    const isTransactionExist = await Transaction.findOne({idempotencyKey: idempotencyKey})

    if(isTransactionExist){
        if(isTransactionExist.status === "COMPLETED"){
            return res.status(200).json({message: "Transaction already completed",transaction: isTransactionExist})
        }
        
        if(isTransactionExist.status === "PENDING"){
            return res.status(200).json({message: "Transaction under process"})
        } 

        if(isTransactionExist.status === "FAILED"){
            return res.status(500).json({message: "Transaction failed"})
        } 

        if(isTransactionExist.status === "REVERSED"){
            return res.status(500).json({message: "Transaction reversed"})
        } 
    }

    const balance = await fromacc.getBalance()

    if(balance < amount){
        return res.status(400).json({message: `Insufficient balance. Current balance is ${balance} and requested amount is ${amount}`})
    }

    const session = await mongoose.startSession()
    session.startTransaction();

    try {
        const transaction =(await Transaction.create([{
            fromAccount: fromAccount,
            toAccount: toAccount,
            amount: amount,
            idempotencyKey: idempotencyKey,
            status: "PENDING"
        }],{session}))[0]


        

        const debitLedgerEntry = await Ledger.create([{
            account: fromAccount,
            amount: amount,
            transaction: transaction._id,
            type: "DEBIT"
        }],{session})

        const creditLedgerEntry = await Ledger.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDIT"
        }],{session})

        await Transaction.findOneAndUpdate(
            {_id: transaction._id},
            {status: "COMPLETED"},
            {session}
        )

        

        await session.commitTransaction()
        session.endSession()

        const updatedTransaction = await Transaction.findById(transaction._id);

        return res.status(201).json({message: "Transaction completed successfully",transaction: updatedTransaction})

        try{
            await emailService.sendTransactionEmail(req.user.email, req.user.name,amount,toAccount)
        }catch(error){
            console.error("Can't send mail",error)
        }

        

    }catch(err){
        await session.abortTransaction()
        session.endSession()
         try{
            await emailService.sendTransactionFailedEmail(req.user.email, req.user.name,amount,toAccount)
        }catch(error){
            console.error("Can't send mail",error)
        }
        return res.status(500).json({message: "Transaction failed",error: err.message})
    }
}

const createInitailFund = async(req,res) => {
    const {toAccount, amount, idempotencyKey} = req.body

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({message: "All fields are required"})
    }

    const toacc = await Account.findOne({_id: toAccount})
    if(!toacc ||toacc.status !== "ACTIVE"){
        return res.status(400).json({message: "To Account does not exist or being closed or frozed by bank"})

    }

    const fromacc = await Account.findOne({
        user: req.user._id
    })

    if(!fromacc || fromacc.status !== "ACTIVE"){
        return res.status(400).json({message: "From Account does not exist or being closed or frozed by bank"})

    }

    const session = await mongoose.startSession()
    session.startTransaction()

    try {
        const transaction = new Transaction({
            fromAccount: fromacc._id,
            toAccount: toAccount,
            amount: amount,
            idempotencyKey: idempotencyKey,
            status: "PENDING"
        })

        const debitLedgerEntry = await Ledger.create([{
            account: fromacc._id,
            amount: amount,
            transaction: transaction._id,
            type: "DEBIT"
        }],{session})

        const creditLedgerEntry = await Ledger.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDIT"
        }] ,{session})

        transaction.status = "COMPLETED"
        await transaction.save({session})

        await session.commitTransaction()
        session.endSession()

        return res.status(201).json({message: "System Transaction completed successfully",transaction: transaction})

    }catch(err){
        await session.abortTransaction()
        session.endSession()
         try{
            await emailService.sendTransactionFailedEmail(req.user.email, req.user.name,amount,toAccount)
        }catch(error){
            console.error("Can't send mail",error)
        }
        return res.status(500).json({message: "Transaction failed",error: err.message})
    }

    


}

module.exports = {
    createTransaction,
    createInitailFund
}