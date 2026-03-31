const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const sizeModel = require('../../../models/sizes.model');
const async = require('async');
exports.withpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            primary.model(constants.MODELS.product, productModel).paginate({
                en_product_name: { '$regex': new RegExp(search, "i") }
            }, {
                page,
                limit: parseInt(limit),
                select: "_id en_product_name gu_product_name hi_product_name mr_product_name bannerImage mobile_banner otherpath mobile_otherpath ingredients howtouse combo_quantity status iswebview ismobileview iscombo cod is_free is_cancellation is_refund isinternationalView updatedAtTimestamp",
                sort: { createdAt: -1 },
                lean: true
            }).then((productData) => {
                async.forEachSeries(productData.docs, (product, next_product) => {
                    (async () => {
                        let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(product._id) }).populate(
                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                        ).lean();
                        product.variantDetails = variantData;
                        next_product();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Product list...', productData, res);
                });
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
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true }).select('en_product_name gu_product_name hi_product_name mr_product_name').lean();
            return responseManager.onSuccess('Product list...', productData, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.getvariant = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { productid } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (productid && productid.trim() != '' && mongoose.Types.ObjectId.isValid(productid)) {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(productid), status: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).lean();
                return responseManager.onSuccess('Variants list...', variantData, res);
            } else {
                return responseManager.badrequest({ message: 'Invalid product id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.getallvariant = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let productIds = await primary.model(constants.MODELS.product, productModel).find({ ismobileview: true, status: true }).select('_id').lean();
            let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: { $in: productIds }, status: true }).populate([
                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name gu_product_name hi_product_name mr_product_name' },
                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
            ]).lean();
            return responseManager.onSuccess('Variants list...', variantData, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}