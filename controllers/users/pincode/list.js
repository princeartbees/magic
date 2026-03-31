const https = require('https');
const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const axios = require('axios');
const agent = new https.Agent({
    rejectUnauthorized: false
});
exports.list = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { pincode } = req.body;
    if (pincode && !(isNaN(pincode))) {
        let url = process.env.POSTAL_PINCODE_API + pincode;
        let pincodeData = await axios.get(url, { httpsAgent: agent });
        if (pincodeData && pincodeData.data[0].PostOffice != null && pincodeData.data[0].PostOffice.length > 0) {
            return responseManager.onSuccess('Pincode details...', pincodeData.data, res);
        } else {
            return responseManager.badrequest({ message: 'Invalid pincode...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid pincode...!' }, res);
    }
}