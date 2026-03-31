const express = require('express');
const router = express.Router();
const listCtrl = require('../../controllers/users/gallary/list');
router.get('/', listCtrl.withOutPagination);
router.post('/', listCtrl.withPagination);
module.exports = router;