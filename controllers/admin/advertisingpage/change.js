const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const advertisingpageModel = require('../../../models/advertisingpage.model');
exports.changeadvertisingpage = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { advertisingpageid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if(advertisingpageid && advertisingpageid.trim() != '' && advertisingpageid != null && mongoose.Types.ObjectId.isValid(advertisingpageid)){
                let advertisingpageData = await primary.model(constants.MODELS.advertisingpages, advertisingpageModel).findById(advertisingpageid).lean();
                let obj = {
                    status : (advertisingpageData.status === true) ? false : true
                };
                await primary.model(constants.MODELS.advertisingpages, advertisingpageModel).findByIdAndUpdate(advertisingpageid,obj);
                let updatedData = await primary.model(constants.MODELS.advertisingpages, advertisingpageModel).findById(advertisingpageid).lean();
                return responseManager.onSuccess('Advertisingpage status change successfully...', updatedData, res);
            }else{
                return responseManager.badrequest({message : 'Invalid advertisingpageid...!'}, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}