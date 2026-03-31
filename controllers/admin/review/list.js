const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productModel = require('../../../models/products.model');
const reviewModel = require('../../../models/reviews.model');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
exports.withOutpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { productid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (productid && productid.trim() != '' && productid != null && mongoose.Types.ObjectId.isValid(productid)) {
                let productData = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
                if (productData && productData != null) {
                    let variantids = await primary.model(constants.MODELS.variant, variantModel).find({productId : new mongoose.Types.ObjectId(productid)}).select('_id').lean();
                    let reviewData = await primary.model(constants.MODELS.review, reviewModel).find({ variantid : {$in : variantids} }).populate({
                        path: 'createBy',
                        model: primary.model(constants.MODELS.users, userModel),
                        select: "profile_pic fullname"
                    }).lean();
                    return responseManager.onSuccess('Review data...', reviewData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid product to get review...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid product to get review...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let { productid, page, limit } = req.body;
            if (productid && productid.trim() != '' && productid != null && mongoose.Types.ObjectId.isValid(productid)) {
                let productData = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
                if (productData && productData != null) {
                    let variantids = await primary.model(constants.MODELS.variant, variantModel).find({productId : new mongoose.Types.ObjectId(productid)}).select('_id').lean();
                    primary.model(constants.MODELS.review, reviewModel).paginate({
                        variantid : {$in : variantids}
                    }, {
                        page,
                        limit: parseInt(limit),
                        populate: {
                            path: 'createBy',
                            model: primary.model(constants.MODELS.users, userModel),
                            select: "profile_pic fullname"
                        },
                        lean: true
                    }).then((reviewData) => {
                        return responseManager.onSuccess('Review data...', reviewData, res);
                    }).catch((error) => {
                        return responseManager.onError(error, res);
                    })
                } else {
                    return responseManager.badrequest({ message: 'Invalid product to get review...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid product to get review...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
