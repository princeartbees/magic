const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
exports.changeStatus = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { productid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (productid && productid.trim() != '' && mongoose.Types.ObjectId.isValid(productid)) {
                let productData = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
                if (productData && productData != null) {
                    let obj = {
                        status: (productData.status === true) ? false : true,
                        updatedBy: new mongoose.Types.ObjectId(adminData._id),
                        updatedAtTimestamp: Date.now()
                    };
                    await primary.model(constants.MODELS.product, productModel).findByIdAndUpdate(productid, obj);
                    await primary.model(constants.MODELS.variant, variantModel).updateMany({ productId: new mongoose.Types.ObjectId(productid) }, obj);
                    return responseManager.onSuccess('Product status change successfully...', 1, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid product details to change status' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid product details to change status' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.changeadmessage = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { variantid, message } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (variantid && variantid != null && variantid != undefined && variantid.trim() != '' && mongoose.Types.ObjectId.isValid(variantid)) {
                if (message && message != null && message != undefined && message.trim() != '') {
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                    if (variantData && variantData != null) {
                        await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantid, { ad_message: message });
                        let updatedvariantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                        return responseManager.onSuccess('Advertisement message updated successfully...', updatedvariantData, res);
                    } else {
                        return responseManager.badrequest({ message: 'Invalid variant id, Please provide valid variant id and try again...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid message, Please provide valid message and try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid variant id, Please provide valid variant id and try again...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}