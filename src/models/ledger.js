const mongoose = require('mongoose')
const transaction = require('./transaction')
const Account = require('./account')

const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: true,
        index: true,
        immutable: true
    },

    amount: {
        type: Number,
        required: true,
        immutable: true
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Transaction",
        required: true,
        index: true,
        immutable: true
    },

    type: {
        type: String,
        enum: {
            values: ["CREDIT","DEBIT"],
            message: "type muste be either debit or credit"
        },
        required: true,
        immutable: true
    }
})

const preventLedgerModification = () => {
    throw new Error("Ledger entries cannot be modified or deleted")
}

ledgerSchema.pre('findOneAndDelete',preventLedgerModification);
ledgerSchema.pre('deleteOne',preventLedgerModification);
ledgerSchema.pre('deleteMany',preventLedgerModification);
ledgerSchema.pre('findOneAndUpdate',preventLedgerModification);
ledgerSchema.pre('updateOne',preventLedgerModification);
ledgerSchema.pre('updateMany',preventLedgerModification);
ledgerSchema.pre('update',preventLedgerModification);
ledgerSchema.pre('findOneAndReplace',preventLedgerModification);

module.exports = mongoose.model("Ledger", ledgerSchema)