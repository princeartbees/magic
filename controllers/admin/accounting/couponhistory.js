const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const userModel = require('../../../models/users.model');
const orderModel = require('../../../models/orders.model');
const couponModel = require('../../../models/coupons.model');
const variantModel = require('../../../models/variants.model');
const productcouponModel = require('../../../models/productcoupon.model');
const sizeModel = require('../../../models/sizes.model');
const async = require('async');
exports.couponhistory = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            if (search && search.trim() != '') {
                filter.use_coupon_code = search;
            } else {
                let finalarray = [];
                let allcoupon = await primary.model(constants.MODELS.coupon, couponModel).find({}).select('coupon_code');
                allcoupon.forEach(element => {
                    finalarray.push(element.coupon_code);
                });
                filter.use_coupon_code = { $in: finalarray };
            }
            primary.model(constants.MODELS.order, orderModel).paginate({
                ...filter,
                replaceorder: false
            }, {
                page,
                limit: parseInt(limit),
                populate: [
                    { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: 'fullname email country_code mobile' },
                    { path: 'variants.variantId', model: primary.model(constants.MODELS.variant, variantModel)},
                ],
                sort: { _id: -1 },
                lean: true
            }).then((orderData) => {
                async.forEachSeries(orderData.docs, (order, next_order) => {
                    async.forEachSeries(order.variants, (variant, next_variant) => {
                        (async () => {
                            let sizeData = await primary.model(constants.MODELS.size, sizeModel).findById(variant.variantId.sizeId).select('size_name').lean();
                            variant.variantId.sizeId = sizeData;
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        next_order();
                    });
                }, () => {
                    return responseManager.onSuccess('Coupon History...', orderData, res);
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
exports.productcouponhistory = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            if (search && search.trim() != '') {
                filter = {
                    "variants.ps_code": search
                }
            } else {
                let finalarray = [];
                let allcoupon = await primary.model(constants.MODELS.productcoupons, productcouponModel).find({}).select('coupon_code');
                allcoupon.forEach(element => {
                    finalarray.push(element.coupon_code);
                });
                filter = {
                    "variants.ps_code": { $in: finalarray }
                }
            }
            primary.model(constants.MODELS.order, orderModel).paginate({
                ...filter,
                replaceorder: false
            }, {
                page,
                limit: parseInt(limit),
                populate: [
                    { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: 'fullname email country_code mobile' },
                    { path: 'variants.variantId', model: primary.model(constants.MODELS.variant, variantModel)},
                ],
                sort: { _id: -1 },
                lean: true
            }).then((orderData) => {
                async.forEachSeries(orderData.docs, (order, next_order) => {
                    async.forEachSeries(order.variants, (variant, next_variant) => {
                        (async () => {
                            let sizeData = await primary.model(constants.MODELS.size, sizeModel).findById(variant.variantId.sizeId).select('size_name').lean();
                            variant.variantId.sizeId = sizeData;
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        next_order();
                    });
                }, () => {
                    return responseManager.onSuccess('Coupon History...', orderData, res);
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