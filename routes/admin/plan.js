const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/admin/plan/list');
const updateCtrl = require('../../controllers/admin/plan/update');
router.post('/list',helper.authenticateToken,listCtrl.withOutpagination);
router.post('/',helper.authenticateToken,listCtrl.withPagination);
router.post('/update',helper.authenticateToken,updateCtrl.planupdate);
module.exports = router;