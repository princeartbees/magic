const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/admin/contact/list');
const getoneCtrl = require('../../controllers/admin/contact/getone');
router.post('/list',helper.authenticateToken,listCtrl.withOutPagination);
router.post('/',helper.authenticateToken,listCtrl.withPagination);
router.post('/getone',helper.authenticateToken,getoneCtrl.getonecontactdetails);
module.exports = router;