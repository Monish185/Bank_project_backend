const express = require('express');
const router = express.Router();
const {createTransaction,createInitailFund} = require('../controllers/transaction.controller')
const {idempotencyMiddleware} = require('../middlewares/idempotency.middleware')
const {authMiddleware,authsystemUserMiddleware} = require("../middlewares/auth.middleware")

router.post("/",authMiddleware,idempotencyMiddleware,createTransaction)
router.post("/system/initial-funds",authsystemUserMiddleware,createInitailFund)

module.exports = router;