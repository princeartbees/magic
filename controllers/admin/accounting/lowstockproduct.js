const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const sizeModel = require('../../../models/sizes.model');
exports.lowstockproduct = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            primary.model(constants.MODELS.variant, variantModel).paginate({
                status: true,
                stock: { $lte: 10 }
            }, {
                page,
                limit: parseInt(limit),
                populate: [
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name gu_product_name hi_product_name mr_product_name bannerImage mobile_banner' },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                ],
                lean: true
            }).then((variantData) => {
                return responseManager.onSuccess('Low stock product...', variantData, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}