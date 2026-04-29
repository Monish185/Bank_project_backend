const express = require('express');
const {authMiddleware} = require("../middlewares/auth.middleware")
const accountController = require('../controllers/account.controller')
const router = express.Router()

router.post("/create",authMiddleware,accountController.createAccount)
router.get("/get-myaccounts",authMiddleware,accountController.getUserAccounts)
router.get("/balance/:accountId",authMiddleware,accountController.getAccountBalance)

module.exports = router;