const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const paymentCategoryModel = require('../../../models/paymentcategories.model');
exports.change = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { paymenttypeid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (paymenttypeid && paymenttypeid.trim() != '' && paymenttypeid != null && mongoose.Types.ObjectId.isValid(paymenttypeid)) {
                let paymentData = await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).findById(paymenttypeid).lean();
                if (paymentData && paymentData != null) {
                    let updateObj = {
                        status: (paymentData.status === true) ? false : true
                    };
                    await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).findByIdAndUpdate(paymenttypeid, updateObj);
                    let updatepayment = await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).findById(paymenttypeid).lean();
                    return responseManager.onSuccess('Status updated successfully...', updatepayment, res);

                } else {
                    return responseManager.badrequest({ message: 'Invalid id to change status...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid id to change status...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}