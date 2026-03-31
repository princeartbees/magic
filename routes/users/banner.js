const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/users/banner/list');
router.get('/',helper.authenticateToken, helper.checkipcountry, listCtrl.getbannerlist);
router.post('/variant', helper.authenticateToken, helper.checkipcountry, listCtrl.getbannervariants);
module.exports = router;