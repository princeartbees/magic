const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const facebookloginCtrl = require('../../controllers/users/auth/facebooklogin');
router.get('/facebook',helper.authenticateToken, facebookloginCtrl.getredirecturl);
router.get('/facebook/callback',helper.authenticateToken, facebookloginCtrl.getfacebookloginres);
module.exports = router;