const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const paymentCategoryModel = require('../../../models/paymentcategories.model');
exports.getone = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let {paymenttypeid} = req.body;
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if(adminData && adminData != null && adminData.status === true){
            if(paymenttypeid && paymenttypeid.trim() != '' && paymenttypeid != null && mongoose.Types.ObjectId.isValid(paymenttypeid)){
                let paymentTypeData = await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).findById(paymenttypeid).lean();
                if(paymentTypeData && paymentTypeData != null){
                    return responseManager.onSuccess('PaymentType Data...',paymentTypeData,res);
                }else{
                    return responseManager.badrequest({message : 'Invalid id to get paymenttype...!'},res);
                }
            }else{
                return responseManager.badrequest({message : 'Invalid id to get paymenttype...!'},res);
            }
        }else{ 
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}