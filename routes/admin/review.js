const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/admin/review/list');
const removeCtrl = require('../../controllers/admin/review/remove');
router.post('/list',helper.authenticateToken, listCtrl.withOutpagination);
router.post('/',helper.authenticateToken, listCtrl.withPagination);
router.post('/remove',helper.authenticateToken, removeCtrl.removereview);
module.exports = router;