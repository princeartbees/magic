const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const listCtrl = require('../../controllers/users/askquestion/list');
const getanswerCtrl = require('../../controllers/users/askquestion/getanswer');
router.post('/',helper.authenticateToken, listCtrl.withoutPagination);
router.post('/getanswer',helper.authenticateToken, getanswerCtrl.getanswer);
module.exports = router;