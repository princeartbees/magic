const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/users/advertising/list');
router.get('/',listCtrl.withoutPagination);
router.post('/',listCtrl.withPagination);
module.exports = router;