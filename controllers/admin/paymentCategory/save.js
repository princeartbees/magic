const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const paymentCategoryModel = require('../../../models/paymentcategories.model');
exports.savePaymentCategory = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let { paymenttypeid, name, description } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (name && name.trim() != '' && name != null) {
                if (paymenttypeid && paymenttypeid.trim() != '' && paymenttypeid != null && mongoose.Types.ObjectId.isValid(paymenttypeid)) {
                    let existType = await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).findOne({
                        _id: { $ne: new mongoose.Types.ObjectId(paymenttypeid) },
                        name: name
                    }).lean();
                    if (existType && existType != null) {
                        return responseManager.badrequest({ message: 'PaymentType already exist...!' }, res);
                    } else {
                        let updateObj = {
                            name: name,
                            description: (description && description.trim() != '') ? description : '',
                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                        };
                        await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).findByIdAndUpdate(paymenttypeid, updateObj);
                        let updatepayment = await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).findById(paymenttypeid).lean();
                        return responseManager.onSuccess('Payment type updated successfully...', updatepayment, res);
                    }
                } else {
                    let exist = await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).findOne({ name: name }).lean();
                    if (exist && exist != null) {
                        return responseManager.badrequest({ message: 'PaymentType already exist...!' }, res);
                    } else {
                        let obj = {
                            name: name,
                            description: (description && description.trim() != '') ? description : '',
                            createdBy: new mongoose.Types.ObjectId(adminData._id),
                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                        };
                        let newPaymentType = await primary.model(constants.MODELS.paymenttype, paymentCategoryModel).create(obj);
                        return responseManager.onSuccess('Payment type added successfully...', newPaymentType, res);
                    }
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid name to add or update paymentCategory...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}