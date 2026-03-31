const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const couponModel = require('../../../models/coupons.model');
const orderModel = require('../../../models/orders.model');
exports.couponApply = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { code, total_purchase, from } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if(from && from.trim() != '' && (from === 'web' || from === 'mobile')){
                let filter = {};
                if(from === 'web'){
                    filter.iswebview = true;
                }else if(from === 'mobile'){
                    filter.ismobileview = true;
                }
                if (code && code.trim() != '' && code != null) {
                    if (total_purchase && !(isNaN(total_purchase)) && total_purchase > 0) {
                        if (userData.base_currency === 'INR') {
                            let Timestamp = Date.now();
                            let currentTimestamp = parseInt(Timestamp + 19800000);
                            let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({
                                endtime: { $gte: currentTimestamp },
                                currency: 'INR',
                                coupon_code: code,
                                status: true,
                                ...filter
                            }).lean();
                            if (couponData && couponData != null) {
                                if (parseInt(couponData.maxlimit) > parseInt(couponData.usecouponcount)) {
                                    if (couponData.min_amount && couponData.min_amount <= total_purchase) {
                                        if (couponData.userlimit === 'single') {
                                            let ckeckOrder = await primary.model(constants.MODELS.order, orderModel).findOne({
                                                $and: [
                                                    { fullfill_status: { $ne: 'rto' } },
                                                    { fullfill_status: { $ne: 'cancelled' } },
                                                ],
                                                use_coupon_code: code,
                                                createBy: new mongoose.Types.ObjectId(userData._id)
                                            }).lean();
                                            if (ckeckOrder && ckeckOrder != null) {
                                                return responseManager.badrequest({ message: 'This coupon apply one time but you have already use this coupon' }, res);
                                            }
                                            let data = {};
                                            if (couponData.discount_type === 'amount') {
                                                data.coupon_discount_amount = couponData.discount;
                                                data.coupon_code = couponData.coupon_code;
                                                data.currency = 'INR';
                                            } else if (couponData.discount_type === 'percentage') {
                                                let discount = parseFloat(parseFloat(parseFloat(parseFloat(total_purchase) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                                data.coupon_discount_amount = discount;
                                                data.coupon_code = couponData.coupon_code;
                                                data.currency = 'INR';
                                            }
                                            return responseManager.onSuccess('Coupon apply successfully...', data, res);
                                        } else if (couponData.userlimit === 'multiple') {
                                            let data = {};
                                            if (couponData.discount_type === 'amount') {
                                                data.coupon_discount_amount = couponData.discount;
                                                data.coupon_code = couponData.coupon_code;
                                                data.currency = 'INR';
                                            } else if (couponData.discount_type === 'percentage') {
                                                let discount = parseFloat(parseFloat(parseFloat(parseFloat(total_purchase) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                                data.coupon_discount_amount = discount;
                                                data.coupon_code = couponData.coupon_code;
                                                data.currency = 'INR';
                                            }
                                            return responseManager.onSuccess('Coupon apply successfully...', data, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: `This coupon apply on minimum ${couponData.min_amount} purchase...!` }, res);
                                    }
                                }else{
                                    return responseManager.badrequest({ message: 'Coupon no longer exists...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Coupon codes no longer exists...!' }, res);
                            }
                        } else {
                            let Timestamp = Date.now();
                            let currentTimestamp = parseInt(Timestamp + 19800000);
                            let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({
                                endtime: { $gte: currentTimestamp },
                                currency: 'USD',
                                coupon_code: code,
                                status: true,
                                ...filter
                            }).lean();
                            if (couponData && couponData != null) {
                                if (parseInt(couponData.maxlimit) > parseInt(couponData.usecouponcount)) {
                                    if (couponData.min_amount && couponData.min_amount <= total_purchase) {
                                        if (couponData.userlimit === 'single') {
                                            let ckeckOrder = await primary.model(constants.MODELS.order, orderModel).findOne({
                                                $and: [
                                                    { fullfill_status: { $ne: 'rto' } },
                                                    { fullfill_status: { $ne: 'cancelled' } },
                                                ],
                                                use_coupon_code: code,
                                                createBy: new mongoose.Types.ObjectId(userData._id)
                                            }).lean();
                                            if (ckeckOrder && ckeckOrder != null) {
                                                return responseManager.badrequest({ message: 'This coupon apply one time but you have already use this coupon' }, res);
                                            }
                                            let data = {};
                                            if (couponData.discount_type === 'amount') {
                                                data.coupon_discount_amount = couponData.discount;
                                                data.coupon_code = couponData.coupon_code;
                                                data.currency = 'USD';
                                            } else if (couponData.discount_type === 'percentage') {
                                                let discount = parseFloat(parseFloat(parseFloat(parseFloat(total_purchase) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                                data.coupon_discount_amount = discount;
                                                data.coupon_code = couponData.coupon_code;
                                                data.currency = 'USD';
                                            }
                                            return responseManager.onSuccess('Coupon apply successfully...', data, res);
                                        } else if (couponData.userlimit === 'multiple') {
                                            let data = {};
                                            if (couponData.discount_type === 'amount') {
                                                data.coupon_discount_amount = couponData.discount;
                                                data.coupon_code = couponData.coupon_code;
                                                data.currency = 'USD';
                                            } else if (couponData.discount_type === 'percentage') {
                                                let discount = parseFloat(parseFloat(parseFloat(parseFloat(total_purchase) * parseFloat(couponData.discount)) / 100).toFixed(2));
                                                data.coupon_discount_amount = discount;
                                                data.coupon_code = couponData.coupon_code;
                                                data.currency = 'USD';
                                            }
                                            return responseManager.onSuccess('Coupon apply successfully...', data, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: `This coupon apply on minimum ${couponData.min_amount} purchase...!` }, res);
                                    }
                                }else{
                                    return responseManager.badrequest({ message: 'Coupon no longer exists...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Coupon codes no longer exists...!' }, res);
                            }
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid total_purchase...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid coupon code...!' }, res);
                }
            }else{
                return responseManager.badrequest({message : 'Invalid request...!'}, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}