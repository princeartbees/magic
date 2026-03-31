const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const invoicesettingModel = require('../../../models/invoicesettings.model');
exports.getoneInvoicesetting = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if(adminData && adminData != null && adminData.status === true){
            let invoicesettingData = await primary.model(constants.MODELS.invoicesetting, invoicesettingModel).findOne({createBy : new mongoose.Types.ObjectId(adminData._id)}).select('-createdAt -updatedAt -__v -updateBy').lean();
            if(invoicesettingData && invoicesettingData != null){
                return responseManager.onSuccess('Invoice setting details...',invoicesettingData,res);
            }else{
                return responseManager.badrequest({message : 'Invoice setting details not found...!'}, res);
            }
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}