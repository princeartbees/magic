const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const multer = require('../../utilities/multer');
const savereviewCtrl = require('../../controllers/admin/addreviews/savereview');
const uploadCtrl = require('../../controllers/admin/addreviews/upload');
router.post('/', helper.authenticateToken, savereviewCtrl.savereview);
router.post('/upload', helper.authenticateToken, multer.memoryUpload.array('files', 5), uploadCtrl.multiple);
module.exports = router;