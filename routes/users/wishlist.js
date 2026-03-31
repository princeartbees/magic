const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const wishlistCtrl = require('../../controllers/users/wishlist/save');
const listCtrl = require('../../controllers/users/wishlist/list');
router.post('/list',helper.authenticateToken,listCtrl.withOutPagination);
router.post('/',helper.authenticateToken,listCtrl.withPagination);
router.post('/save',helper.authenticateToken,wishlistCtrl.saveWishList);
module.exports = router;