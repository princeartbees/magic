const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const multer = require('../../utilities/multer');
const profileUploadCtrl = require('../../controllers/users/profile/upload');
const editProfileCtrl = require('../../controllers/users/profile/edit');
const getoneCtrl = require('../../controllers/users/profile/getone');
router.get('/',helper.authenticateToken,getoneCtrl.getoneProfile)
router.post('/uploadprofile',helper.authenticateToken,multer.memoryUpload.single('file'),profileUploadCtrl.profileUpload);
router.post('/edit',helper.authenticateToken,editProfileCtrl.editCtrl);
module.exports = router;