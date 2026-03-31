const express = require('express');
const router = express.Router();
const cronapiCtrl = require('../../controllers/users/cron/cronapi');
router.get('/senttipsandoffer', cronapiCtrl.sendtipsandoffermail);
router.get('/sentcartmail', cronapiCtrl.sendcartmail);
module.exports = router;