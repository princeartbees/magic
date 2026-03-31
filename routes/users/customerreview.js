const express = require('express');
const router = express.Router();
const listCtrl = require('../../controllers/users/customerreview/list');
router.get('/', listCtrl.withOutPagination);
module.exports = router;