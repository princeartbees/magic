const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const sizeModel = require('../../../models/sizes.model');
exports.changeStatusCtrl = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { sizeid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (sizeid && sizeid.trim() != '' && sizeid != null && mongoose.Types.ObjectId.isValid(sizeid)) {
                let sizeData = await primary.model(constants.MODELS.size, sizeModel).findById(sizeid).lean();
                if (sizeData && sizeData != null) {
                    let updateObj = {
                        status: (sizeData.status === true) ? false : true
                    };
                    await primary.model(constants.MODELS.size, sizeModel).findByIdAndUpdate(sizeid, updateObj);
                    let updatedsizeData = await primary.model(constants.MODELS.size, sizeModel).findById(sizeid).lean();
                    return responseManager.onSuccess('Size status change successfully...', updatedsizeData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid size id...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid size id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}