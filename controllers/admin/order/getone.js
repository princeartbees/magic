const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const addressModel = require('../../../models/address.model');
const userModel = require('../../../models/users.model');
const orderModel = require('../../../models/orders.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const sizeModel = require('../../../models/sizes.model');
const async = require('async');
exports.getOneOrder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { orderid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (orderid && orderid.trim() != '' && orderid != null && mongoose.Types.ObjectId.isValid(orderid)) {
                let orderData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).populate([
                    { path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                    { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: 'fullname email' }
                ]).lean();
                if (orderData && orderData != null) {
                    async.forEachSeries(orderData.variants, (variant, next_variant) => {
                        (async () => {
                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name bannerImage mobile_banner' },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                            ]).select('productId sizeId').lean();
                            variant.variantId = variantData;
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('Order details...', orderData, res);
                    });
                } else {
                    return responseManager.badrequest({ message: 'Invalid orderId...' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid orderId...' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}