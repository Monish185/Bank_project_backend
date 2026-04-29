const mongoose = require('mongoose');
const ledger = require('./ledger');
const accountSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "Account must be associated with a user"],
        index: true
    },
    status: {
        type: String,
        enum:{
            values: ["ACTIVE", "FROZEN", "CLOSED"],
            message: "Status must be either active, frozen or closed"
        },
        default: "ACTIVE"
    },
    currency: {
        type: String,
        required: [true, "Currency is required for creating an account"],
        default: "INR"
    }
},
{
    timestamps: true
})

accountSchema.index({user: 1 , status: 1}) 

accountSchema.methods.getBalance = async function() {
    const balance = await ledger.aggregate([
        {
            $match: {
                account: this._id
            }
        },
        {
            $group: {
                _id: null,
                totalDebit: {
                    $sum: {
                        $cond: [
                            {$eq: ["$type","DEBIT"]},
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit: {
                    $sum: {
                        $cond: [
                            {$eq: ["$type","CREDIT"]},
                            "$amount",
                            0
                        ]
                    }
                },
            }
        },
        {
            $project: {
                _id: 0,
                balance: {
                    $subtract: ["$totalCredit", "$totalDebit"]
                }
            }
        }
    ])

    if(balance.length === 0){
        return 0;
    }

    return balance[0].balance
}

module.exports = mongoose.model("Account", accountSchema)