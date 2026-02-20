const express = require('express');
const router = express.Router();
const installmentsController = require('../controllers/installments.controller');
const auth = require('../middlewares/auth.middleware');

router.use(auth); // Protect all routes

// Generate installments for a buyer
router.post('/generate/:buyerId', installmentsController.generateInstallments);

// Create a single manual installment
router.post('/create', installmentsController.createInstallment);

// Get all installments for a buyer
router.get('/buyer/:buyerId', installmentsController.getInstallmentsByBuyer);

// Mark an installment as paid
router.put('/:id/pay', installmentsController.markAsPaid);

// Mark an installment as pending (undo payment)
router.put('/:id/unpay', installmentsController.markAsPending);

// Get overdue installments (for notifications)
router.get('/overdue', installmentsController.getOverdueInstallments);

// Get upcoming installments within 7 days (for notifications)
router.get('/upcoming', installmentsController.getUpcomingInstallments);

// Get installment statistics
router.get('/stats', installmentsController.getInstallmentStats);

module.exports = router;
