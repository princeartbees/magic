const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/users/notification/list');
router.get('/', helper.authenticateToken, listCtrl.withoutpagination);
router.post('/', helper.authenticateToken, listCtrl.withpagination);
module.exports = router;