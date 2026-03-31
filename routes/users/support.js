const express = require('express');
const router = express.Router();
const multer = require('../../utilities/multer');
const supportsaveCtrl = require('../../controllers/users/supports/save');
router.post('/', multer.memoryUpload.single('file'), supportsaveCtrl.save);
module.exports = router;