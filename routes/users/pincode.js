const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/users/pincode/list');
router.post('/', listCtrl.list);
module.exports = router;