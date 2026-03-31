const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const gallaryModel = require('../../../models/gallaries.model');
exports.getonegallary = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { gallaryid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if(gallaryid && gallaryid != null && mongoose.Types.ObjectId.isValid(gallaryid)){
                let gallaryData = await primary.model(constants.MODELS.gallaries, gallaryModel).findById(gallaryid).lean();
                return responseManager.onSuccess('Gallary data...', gallaryData, res);
            }else{
                return responseManager.badrequest({ message: 'Invalid gallary id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
