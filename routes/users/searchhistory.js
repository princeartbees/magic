const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/users/searchhistory/list');
const clearCtrl = require('../../controllers/users/searchhistory/clear');
router.get('/', helper.authenticateToken, listCtrl.withOutPagination);
router.get('/clear', helper.authenticateToken, clearCtrl.clearSearch);
router.post('/', helper.authenticateToken, listCtrl.withPagiantion);
module.exports = router;