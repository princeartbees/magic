const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const subscriptionplanCtrl = require('../../controllers/users/subscriptionplan/list');
router.post('/list', helper.authenticateToken, helper.checkipcountry, subscriptionplanCtrl.withoutpagination);
router.post('/', helper.authenticateToken, helper.checkipcountry, subscriptionplanCtrl.withpagination);
module.exports = router;