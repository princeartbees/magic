const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const forgotCtrl = require('../../controllers/users/forgetpin/forget');
router.post('/forgot', forgotCtrl.forgotpin);
router.post('/verification', forgotCtrl.verificationotp);
router.post('/reset', forgotCtrl.resetpin);
router.post('/change',helper.authenticateToken, forgotCtrl.changepin);
module.exports = router;