const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const saveCtrl = require('../../controllers/users/savelater/save');
const listCtrl = require('../../controllers/users/savelater/list');
router.post('/',helper.authenticateToken,listCtrl.withPagination);
router.post('/save',helper.authenticateToken,saveCtrl.saveforlater);
module.exports = router;