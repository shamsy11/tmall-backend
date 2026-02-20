const express = require('express');
const router = express.Router();
const plotsController = require('../controllers/plots.controller');
const auth = require('../middlewares/auth.middleware');

router.use(auth);

router.post('/seed', plotsController.seedPlots);
router.post('/', plotsController.createPlot);
router.get('/', plotsController.getAllPlots);
router.get('/stats/all', plotsController.getPlotStats);
router.put('/:id', plotsController.updatePlot);
router.patch('/:id/status', plotsController.updatePlotStatus);

module.exports = router;
