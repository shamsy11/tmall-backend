const express = require('express');
const router = express.Router();
const documentsController = require('../controllers/documents.controller');
const auth = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

router.use(auth);

router.post('/upload', upload.single('file'), documentsController.uploadDocument);
router.get('/buyer/:buyerId', documentsController.getBuyerDocuments);
router.delete('/:id', documentsController.deleteDocument);

module.exports = router;
