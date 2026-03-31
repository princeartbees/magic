const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
exports.changeadminStatus = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { adminid} = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (adminid && adminid.trim() != '' && adminid != null && mongoose.Types.ObjectId.isValid(adminid)) {
                let admindetails = await primary.model(constants.MODELS.admin, adminModel).findById(adminid).lean();
                if (admindetails && admindetails != null) {
                    let updateObj = {
                        status : (admindetails.status === true) ? false : true
                    }
                    await primary.model(constants.MODELS.admin, adminModel).findByIdAndUpdate(adminid, updateObj);
                    return responseManager.onSuccess('Admin status change successfully...', 1, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid admin id...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid admin id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}