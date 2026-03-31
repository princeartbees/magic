const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/admin/support/list');
const getoneCtrl = require('../../controllers/admin/support/getone');
router.post('/list',helper.authenticateToken,listCtrl.withOutPagination);
router.post('/',helper.authenticateToken,listCtrl.withPagination);
router.post('/getone',helper.authenticateToken,getoneCtrl.getonesupportdetails);
module.exports = router;