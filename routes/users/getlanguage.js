const express = require('express');
const router = express.Router();
const helper = require('../../utilities/helper');
const responseManager = require('../../utilities/responseManager');
router.get('/', helper.checkipcountry, async (req, res) => {
    if (req.country && req.country == 'IN') {
        const clientipAddress = req.headers["x-real-ip"];
        console.log("clientipAddress->",clientipAddress);
        let language = 'english';
        let resdata = await helper.getregion(clientipAddress);
        console.log("resdata->",resdata);
        if (resdata && resdata.addressCountryCode && resdata.addressCountryCode === 'IN') {
            if (resdata.addressRegion && resdata.addressRegion != '' && resdata.addressRegion === 'Maharashtra') {
                language = 'marathi';
            } else if (resdata.addressRegion && resdata.addressRegion != '' && resdata.addressRegion === 'Gujarat') {
                language = 'gujarati';
            } else {
                language = 'english';
            }
        }
        let obj = {
            language: language
        };
        return responseManager.onSuccess('Lenguage details...', obj, res);
    } else {
        let obj = {
            language: 'english'
        };
        return responseManager.onSuccess('Lenguage details...', obj, res);
    }
});
module.exports = router;