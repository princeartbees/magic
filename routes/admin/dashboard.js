const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const countsCtrl = require('../../controllers/admin/dashboard/counts');
const orderGraphCtrl = require('../../controllers/admin/dashboard/ordergraph');
router.post('/counts',helper.authenticateToken, countsCtrl.dashboardcounts);
router.post('/orderreports',helper.authenticateToken, orderGraphCtrl.dashboardordergraph);
module.exports = router;