const express = require('express');
const router = express.Router();
const paymentsController = require('../controllers/payments.controller');
const auth = require('../middlewares/auth.middleware');

router.use(auth);

router.post('/', paymentsController.createPayment);
router.get('/', paymentsController.getAllPayments);
router.get('/stats/all', paymentsController.getPaymentStats);

module.exports = router;
