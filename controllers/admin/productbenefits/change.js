const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productbenefitsModel = require('../../../models/productbenefits.model');
exports.changeStatus = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { productbenefitsid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (productbenefitsid && productbenefitsid.trim() != '' && productbenefitsid != null && mongoose.Types.ObjectId.isValid(productbenefitsid)) {
                let productbenefitsData = await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findById(productbenefitsid).lean();
                if (productbenefitsData && productbenefitsData != null) {
                    let obj = {
                        status: (productbenefitsData.status === true) ? false : true
                    };
                    await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findByIdAndUpdate(productbenefitsData._id, obj);
                    let updatedproductbenefitsData = await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findById(productbenefitsid).lean();
                    return responseManager.onSuccess('Product Benefits data updated successfully...', updatedproductbenefitsData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid product benefits id...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid product benefits id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}