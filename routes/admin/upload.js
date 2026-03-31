const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const multer = require('../../utilities/multer');
const UploadCtrl = require('../../controllers/admin/products/upload');
router.post('/banner', helper.authenticateToken, multer.memoryUpload.single('image'), UploadCtrl.uploadSingle);
router.post('/media', helper.authenticateToken, multer.memoryUpload.array('files', 5), UploadCtrl.multiple);
router.post('/productflowimage', helper.authenticateToken, multer.memoryUpload.single('file'), UploadCtrl.productflowimageupload);
module.exports = router;