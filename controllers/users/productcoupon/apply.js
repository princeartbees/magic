const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const productcouponModel = require('../../../models/productcoupon.model');
const variantModel = require('../../../models/variants.model');
const orderModel = require('../../../models/orders.model');
exports.applycoupon = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        const { couponcode, from } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (couponcode && couponcode.trim() != '' && couponcode != null) {
                let filter = {};
                if (from && from.trim() != '' && (from === 'web' || from === 'mobile')) {
                    if (from === 'web') {
                        filter.iswebview = true;
                    } else if (from === 'mobile') {
                        filter.ismobileview = true;
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid request...!' }, res);
                }
                if (userData.base_currency === 'INR') {
                    let Timestamp = Date.now();
                    let currentTimestamp = parseInt(Timestamp + 19800000);
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ coupon_code: couponcode, status: true, currency: 'INR', endtime: { $gte: currentTimestamp }, ...filter }).lean();
                    if (couponData && couponData != null) {
                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(couponData.variant).lean();
                        if (parseInt(couponData.maxlimit) > parseInt(couponData.usecouponcount)) {
                            if (couponData.userlimit === 'single') {
                                let ckeckOrder = await primary.model(constants.MODELS.order, orderModel).findOne({
                                    $and: [
                                        { fullfill_status: { $ne: 'rto' } },
                                        { fullfill_status: { $ne: 'cancelled' } },
                                    ],
                                    "variants.ps_code": couponcode,
                                    createBy: new mongoose.Types.ObjectId(userData._id)
                                }).lean();
                                if (ckeckOrder && ckeckOrder != null) {
                                    return responseManager.badrequest({ message: 'This coupon apply one time but you have already use this coupon' }, res);
                                }
                                let data = {};
                                if (couponData.discount_type === 'amount') {
                                    data.discount_amount = couponData.discount;
                                    data.coupon_code = couponData.coupon_code;
                                    data.currency = 'INR';
                                } else if (couponData.discount_type === 'percentage') {
                                    let discount = parseFloat(parseFloat(parseFloat(parseFloat(variantData.inr_gross_amount) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                    data.discount_amount = discount;
                                    data.coupon_code = couponData.coupon_code;
                                    data.currency = 'INR';
                                }
                                return responseManager.onSuccess('Coupon apply successfully...', data, res);
                            } else if (couponData.userlimit === 'multiple') {
                                let data = {};
                                if (couponData.discount_type === 'amount') {
                                    data.discount_amount = couponData.discount;
                                    data.coupon_code = couponData.coupon_code;
                                    data.currency = 'INR';
                                } else if (couponData.discount_type === 'percentage') {
                                    let discount = parseFloat(parseFloat(parseFloat(parseFloat(variantData.inr_gross_amount) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                    data.discount_amount = discount;
                                    data.coupon_code = couponData.coupon_code;
                                    data.currency = 'INR';
                                }
                                return responseManager.onSuccess('Coupon apply successfully...', data, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Coupon no longer exist...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Coupon no longer exist...!' }, res);
                    }
                } else {
                    let Timestamp = Date.now();
                    let currentTimestamp = parseInt(Timestamp + 19800000);
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ coupon_code: couponcode, status: true, currency: 'USD', endtime: { $gte: currentTimestamp }, ...filter }).lean();
                    if (couponData && couponData != null) {
                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(couponData.variant).lean();
                        if (parseInt(couponData.maxlimit) > parseInt(couponData.usecouponcount)) {
                            if (couponData.userlimit === 'single') {
                                let ckeckOrder = await primary.model(constants.MODELS.order, orderModel).findOne({
                                    $and: [
                                        { fullfill_status: { $ne: 'rto' } },
                                        { fullfill_status: { $ne: 'cancelled' } },
                                    ],
                                    "variants.ps_code": couponcode,
                                    createBy: new mongoose.Types.ObjectId(userData._id)
                                }).lean();
                                if (ckeckOrder && ckeckOrder != null) {
                                    return responseManager.badrequest({ message: 'This coupon apply one time but you have already use this coupon' }, res);
                                }
                                let data = {};
                                if (couponData.discount_type === 'amount') {
                                    data.discount_amount = couponData.discount;
                                    data.coupon_code = couponData.coupon_code;
                                    data.currency = 'USD';
                                } else if (couponData.discount_type === 'percentage') {
                                    let discount = parseFloat(parseFloat(parseFloat(parseFloat(variantData.usd_gross_amount) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                    data.discount_amount = discount;
                                    data.coupon_code = couponData.coupon_code;
                                    data.currency = 'USD';
                                }
                                return responseManager.onSuccess('Coupon apply successfully...', data, res);
                            } else if (couponData.userlimit === 'multiple') {
                                let data = {};
                                if (couponData.discount_type === 'amount') {
                                    data.discount_amount = couponData.discount;
                                    data.coupon_code = couponData.coupon_code;
                                    data.currency = 'USD';
                                } else if (couponData.discount_type === 'percentage') {
                                    let discount = parseFloat(parseFloat(parseFloat(parseFloat(variantData.usd_gross_amount) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                    data.discount_amount = discount;
                                    data.coupon_code = couponData.coupon_code;
                                    data.currency = 'USD';
                                }
                                return responseManager.onSuccess('Coupon apply successfully...', data, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Coupon no longer exist...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Coupon no longer exist...!' }, res);
                    }
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid coupon code...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}