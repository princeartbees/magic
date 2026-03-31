const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const subscriptionplanModel = require('../../../models/subscriptionplan.model');
exports.changeStatus = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { planid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if(planid && planid.trim() != '' && planid != null && mongoose.Types.ObjectId.isValid(planid)){
                let subscriptionplanData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findById(planid).lean();
                if (subscriptionplanData && subscriptionplanData != null) {
                    let updateObj = {
                        status: (subscriptionplanData.status === true) ? false : true
                    };
                    await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findByIdAndUpdate(planid, updateObj);
                    let updatedplanData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findById(planid).lean();
                    return responseManager.onSuccess('Plan status change successfully...', updatedplanData, res);
                } else {
                    return responseManager.badrequest({message : 'Invalid planid...!'}, res);
                }
            }else{
                return responseManager.badrequest({message : 'Invalid planid...!'}, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}