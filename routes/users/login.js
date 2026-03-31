const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const userloginCtrl = require('../../controllers/users/login/login')
const existCtrl = require('../../controllers/users/login/exist');
router.post('/', userloginCtrl.login);
router.post('/exist', existCtrl.userExist);
module.exports = router;