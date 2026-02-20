const express = require('express');
const router = express.Router();
const buyersController = require('../controllers/buyers.controller');
const auth = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

router.use(auth); // Protect all routes

router.post('/', auth, upload.fields([
    { name: 'profile_photo', maxCount: 1 },
    { name: 'national_id_front', maxCount: 1 },
    { name: 'national_id_back', maxCount: 1 },
    { name: 'residence_card_front', maxCount: 1 },
    { name: 'residence_card_back', maxCount: 1 }
]), buyersController.createBuyer);
router.get('/', buyersController.getAllBuyers);
router.get('/stats', buyersController.getBuyerStats);
router.get('/sales-by-month', buyersController.getSalesByMonth);
router.get('/:id', buyersController.getBuyerById);
router.put('/:id', auth, upload.fields([
    { name: 'profile_photo', maxCount: 1 },
    { name: 'national_id_front', maxCount: 1 },
    { name: 'national_id_back', maxCount: 1 },
    { name: 'residence_card_front', maxCount: 1 },
    { name: 'residence_card_back', maxCount: 1 }
]), buyersController.updateBuyer);
router.delete('/:id', buyersController.deleteBuyer);

module.exports = router;
