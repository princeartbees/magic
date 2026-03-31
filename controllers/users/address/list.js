const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const addressModel = require('../../../models/address.model');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let {page, limit} = req.body;
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.userId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if(userData && userData != null && userData.status === true){
            primary.model(constants.MODELS.address, addressModel).paginate({
                createBy : new mongoose.Types.ObjectId(userData._id),
                status : true
            },{
                page,
                limit : parseInt(limit),
                select : '-status -createBy -createdAt -updatedAt -__v',
                lean : true
            }).then((addressData) => {
                return responseManager.onSuccess('Address data...',addressData, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}