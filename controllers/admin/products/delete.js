const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const variantModel = require('../../../models/variants.model');
const orderModel = require('../../../models/orders.model');
const reviewModel = require('../../../models/reviews.model');
exports.deleteVariant = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { variantid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (variantid && variantid.trim() != '' && mongoose.Types.ObjectId.isValid(variantid)) {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                if (variantData && variantData != null) {
                    let existReview = await primary.model(constants.MODELS.review, reviewModel).findOne({ variantid: new mongoose.Types.ObjectId(variantid) }).lean();
                    let existorder = await primary.model(constants.MODELS.order, orderModel).findOne({ variants: { $elemMatch: { variantId: new mongoose.Types.ObjectId(variantid) } } }).lean();
                    if (existReview == null && existorder == null) {
                        await primary.model(constants.MODELS.variant, variantModel).findByIdAndDelete(variantid);
                        return responseManager.onSuccess('Variant delete successfully...', 1, res);
                    } else {
                        return responseManager.badrequest({ message: 'This variant has some order and review so you cannot delete it...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Variant not exist...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid variant details to delete...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}