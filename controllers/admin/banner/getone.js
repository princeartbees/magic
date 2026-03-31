const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const bannerModel = require('../../../models/banner.model');
exports.getonebanner = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { bannerid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if(bannerid && bannerid.trim() != '' && bannerid != null && mongoose.Types.ObjectId.isValid(bannerid)){
                let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                return responseManager.onSuccess('Banner data...', bannerData, res);
            }else{
                return responseManager.badrequest({message : 'Invalid banner id...!'}, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}