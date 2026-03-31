const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const userModel = require('../../../models/users.model');
const addressModel =require('../../../models/address.model');
exports.getoneuser = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { userid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if(userid && userid.trim() != '' && mongoose.Types.ObjectId.isValid(userid)){
                let userData = await primary.model(constants.MODELS.users, userModel).findById(userid).select('profile_pic fullname email country_code mobile gender status base_currency').lean();
                let useraddress = await primary.model(constants.MODELS.address, addressModel).find({createBy : new mongoose.Types.ObjectId(userid), status : true}).lean();
                userData.userAddress = useraddress;
                return responseManager.onSuccess('User details...', userData, res);
            }else{
                return responseManager.badrequest({message : 'Invalid userid..!'}, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};