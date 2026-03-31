const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const responseManager = require('../../utilities/responseManager');
router.get('/', helper.checkipcountry, async (req, res) => {
    let obj = {
        country: req.country
    };
    return responseManager.onSuccess('Country data...', obj, res);
});
module.exports = router;