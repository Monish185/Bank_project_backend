const Account = require("../models/account");
const jwt = require('jsonwebtoken')
const emailService = require("../services/email.service")
const client = require("../config/redis")

const createAccount = async (req,res) => {
    const user = req.user;

    try{
        const account = await Account.create({
            user: user._id
        })
        return res.status(201).json({account})
    }catch (err){
        return res.status(500).json({message: "Internal server error", error: err.message})
    }
}

const getUserAccounts = async(req,res) => {
    try{
        const userId = req.user._id;

        const cacheKey = `accounts:${userId}`;

        const cached = await client.get(cacheKey);

        if(cached){
            console.log("⚡ Accounts from Redis");
            return res.status(200).json({
                accounts: JSON.parse(cached)
            });
        }

        const accounts = await Account.find({
            user: userId
        });

        await client.set(cacheKey, JSON.stringify(accounts), "EX", 300);

        return res.status(200).json({
            accounts
        });

    }catch(err){
        return res.status(500).json({message: "Internal server error", error: err.message});
    }
}

const getAccountBalance = async(req,res) => {
    try{
        const {accountId} = req.params;
        const userId = req.user._id;

        const cacheKey = `balance:${accountId}`;

        const cached = await client.get(cacheKey);

        if(cached){
            console.log("⚡ Balance from Redis");
            return res.status(200).json(JSON.parse(cached));
        }

        const account = await Account.findOne({
            _id: accountId,
            user: userId
        });

        if(!account){
            return res.status(404).json({message: "Account not found"});
        }

        const balance = await account.getBalance();

        const response = {
            message: "Account id and balance is",
            accountId: account._id,
            balance: balance
        };

        await client.set(cacheKey, JSON.stringify(response), "EX", 300);

        return res.status(200).json(response);

    }catch(err){
        return res.status(500).json({message: "Internal server error", error: err.message});
    }
}

module.exports = {
    createAccount,
    getUserAccounts,
    getAccountBalance
}