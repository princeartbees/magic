const express = require('express');
const router = express.Router();
const listCtrl = require('../../controllers/users/productbenefits/list');
router.post('/list', listCtrl.withOutPagination);
router.post('/', listCtrl.withPagination);
router.post('/landing', listCtrl.productbenefitlanding);
module.exports = router;