const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const multer = require('../../utilities/multer');
const adduserCtrl = require('../../controllers/admin/addreviews/adduser');
router.post('/', helper.authenticateToken, adduserCtrl.adduser);
router.post('/uploadprofile', helper.authenticateToken, multer.memoryUpload.single('file'), adduserCtrl.uploadprofile);
router.post('/review', helper.authenticateToken, adduserCtrl.listreview);
module.exports = router;