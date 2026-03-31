const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const couponModel = require('../../../models/coupons.model');
const orderModel = require('../../../models/orders.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search, total_purchase, from } = req.body;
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
                if (total_purchase && !(isNaN(total_purchase)) && total_purchase > 0) {
                    if (userData.base_currency === 'INR') {
                        let Timestamp = Date.now();
                        let currentTimestamp = parseInt(Timestamp + 19800000);
                        primary.model(constants.MODELS.coupon, couponModel).paginate({
                            coupon_code: { '$regex': new RegExp(search, "i") },
                            endtime: { $gte: currentTimestamp },
                            currency: 'INR',
                            status: true,
                            ...filter
                        }, {
                            page,
                            limit: parseInt(limit),
                            // select: 'banner name coupon_code brief min_amount userlimit maxlimit usecouponcount discount_type discount tc',
                            lean: true
                        }).then((couponData) => {
                            async.forEachSeries(couponData.docs, (coupon, next_coupon) => {
                                (async () => {
                                    if (parseInt(coupon.maxlimit) > parseInt(coupon.usecouponcount)) {
                                        coupon.is_apply = true;
                                        if (coupon.min_amount <= total_purchase && coupon.userlimit === 'single') {
                                            let checkExist = await primary.model(constants.MODELS.order, orderModel).findOne({
                                                $and: [
                                                    { fullfill_status: { $ne: 'rto' } },
                                                    { fullfill_status: { $ne: 'cancelled' } },
                                                ],
                                                use_coupon_code: coupon.coupon_code,
                                                createBy: new mongoose.Types.ObjectId(userData._id)
                                            }).lean();
                                            coupon.is_apply = (checkExist && checkExist != null) ? false : true;
                                        } else {
                                            coupon.is_apply = (coupon.min_amount <= total_purchase && coupon.userlimit === 'multiple') ? true : false;
                                        }
                                    }else{
                                        coupon.is_apply = false;
                                    }
                                    next_coupon();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                return responseManager.onSuccess('Coupon list...', couponData, res);
                            });
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    } else {
                        let Timestamp = Date.now();
                        let currentTimestamp = parseInt(Timestamp + 19800000);
                        primary.model(constants.MODELS.coupon, couponModel).paginate({
                            coupon_code: { '$regex': new RegExp(search, "i") },
                            endtime: { $gte: currentTimestamp },
                            currency: 'USD',
                            status: true,
                            ...filter
                        }, {
                            page,
                            limit: parseInt(limit),
                            // select: 'banner name coupon_code brief min_amount userlimit maxlimit usecouponcount discount_type discount tc',
                            lean: true
                        }).then((couponData) => {
                            async.forEachSeries(couponData.docs, (coupon, next_coupon) => {
                                (async () => {
                                    if (parseInt(coupon.maxlimit) > parseInt(coupon.usecouponcount)) {
                                        coupon.is_apply = true;
                                        if (coupon.min_amount <= total_purchase && coupon.userlimit === 'single') {
                                            let checkExist = await primary.model(constants.MODELS.order, orderModel).findOne({
                                                $and: [
                                                    { fullfill_status: { $ne: 'rto' } },
                                                    { fullfill_status: { $ne: 'cancelled' } },
                                                ],
                                                use_coupon_code: coupon.coupon_code,
                                                createBy: new mongoose.Types.ObjectId(userData._id)
                                            }).lean();
                                            coupon.is_apply = (checkExist && checkExist != null) ? false : true;
                                        } else {
                                            coupon.is_apply = (coupon.min_amount <= total_purchase && coupon.userlimit === 'multiple') ? true : false;
                                        }
                                    }else{
                                        coupon.is_apply = false;
                                    }
                                    next_coupon();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                return responseManager.onSuccess('Coupon list...', couponData, res);
                            });
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }
                } else {
                    let Timestamp = Date.now();
                    let currentTimestamp = parseInt(Timestamp + 19800000);
                    if (userData.base_currency === 'INR') {
                        primary.model(constants.MODELS.coupon, couponModel).paginate({
                            coupon_code: { '$regex': new RegExp(search, "i") },
                            endtime: { $gte: currentTimestamp },
                            currency: 'INR',
                            status: true,
                            ...filter
                        }, {
                            page,
                            limit: parseInt(limit),
                            // select: 'banner name coupon_code brief min_amount userlimit maxlimit usecouponcount discount_type discount tc',
                            lean: true
                        }).then((couponData) => {
                            return responseManager.onSuccess('Coupon list...', couponData, res);
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }else{
                        primary.model(constants.MODELS.coupon, couponModel).paginate({
                            coupon_code: { '$regex': new RegExp(search, "i") },
                            endtime: { $gte: currentTimestamp },
                            currency: 'USD',
                            status: true,
                            ...filter
                        }, {
                            page,
                            limit: parseInt(limit),
                            // select: 'banner name coupon_code brief min_amount userlimit maxlimit usecouponcount discount_type discount tc',
                            lean: true
                        }).then((couponData) => {
                            return responseManager.onSuccess('Coupon list...', couponData, res);
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }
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
exports.withoutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        const {from} = req.body;
        if(from && from.trim() != '' && (from === 'web' || from === 'mobile')){
            let filter = {};
            if(from === 'web'){
                filter.iswebview = true;
            }else if(from === 'mobile'){
                filter.ismobileview = true;
            }
            if(req.country && req.country == 'IN'){
                let Timestamp = Date.now();
                let currentTimestamp = parseInt(Timestamp + 19800000);
                let couponData = await primary.model(constants.MODELS.coupon, couponModel).find({endtime: { $gte: currentTimestamp }, currency: 'INR',status: true, ...filter}).lean();
                return responseManager.onSuccess('Coupon list...', couponData, res);
            }else{
                let Timestamp = Date.now();
                let currentTimestamp = parseInt(Timestamp + 19800000);
                let couponData = await primary.model(constants.MODELS.coupon, couponModel).find({endtime: { $gte: currentTimestamp }, currency: 'USD',status: true, ...filter}).lean();
                return responseManager.onSuccess('Coupon list...', couponData, res);
            }
        }else{
            return responseManager.badrequest({message : 'Invalid request...!'}, res);
        }
}