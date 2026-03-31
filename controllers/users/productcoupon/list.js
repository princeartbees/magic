const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const productcouponModel = require('../../../models/productcoupon.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search, variants, from } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let filter = {};
    if (variants && Array.isArray(variants) && variants.length > 0) {
        if (from && from.trim() != '' && (from === 'web' || from === 'mobile')) {
            if (from === 'web') {
                filter.iswebview = true;
            } else if (from === 'mobile') {
                filter.ismobileview = true;
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid request...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid variants...!' }, res);
    }
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (userData.base_currency == 'INR') {
                let Timestamp = Date.now();
                let currentTimestamp = parseInt(Timestamp + 19800000);
                primary.model(constants.MODELS.productcoupons, productcouponModel).paginate({
                    coupon_code: { '$regex': new RegExp(search, "i") },
                    variant: { $in: variants },
                    endtime: { $gte: currentTimestamp },
                    currency: "INR",
                    ...filter,
                    status: true
                }, {
                    page,
                    limit: parseInt(limit),
                    // select: 'banner name variant coupon_code brief userlimit maxlimit usecouponcount discount_type discount tc',
                    lean: true
                }).then((couponData) => {
                    let finalarray = [];
                    async.forEachSeries(couponData.docs, (coupon, next_coupon) => {
                        if (coupon.maxlimit > coupon.usecouponcount) {
                            finalarray.push(coupon);
                        }
                        next_coupon();
                    }, () => {
                        return responseManager.onSuccess('Coupon list...', finalarray, res);
                    });
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            } else {
                let Timestamp = Date.now();
                let currentTimestamp = parseInt(Timestamp + 19800000);
                primary.model(constants.MODELS.productcoupons, productcouponModel).paginate({
                    coupon_code: { '$regex': new RegExp(search, "i") },
                    variant: { $in: variants },
                    endtime: { $gte: currentTimestamp },
                    currency: "USD",
                    ...filter,
                    status: true
                }, {
                    page,
                    limit: parseInt(limit),
                    // select: 'banner name variant coupon_code brief userlimit maxlimit usecouponcount discount_type discount tc',
                    lean: true
                }).then((couponData) => {
                    let finalarray = [];
                    async.forEachSeries(couponData.docs, (coupon, next_coupon) => {
                        if (coupon.maxlimit > coupon.usecouponcount) {
                            finalarray.push(coupon);
                        }
                        next_coupon();
                    }, () => {
                        return responseManager.onSuccess('Coupon list...', finalarray, res);
                    });
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        if (req.country && req.country == 'IN') {
            let Timestamp = Date.now();
            let currentTimestamp = parseInt(Timestamp + 19800000);
            primary.model(constants.MODELS.productcoupons, productcouponModel).paginate({
                coupon_code: { '$regex': new RegExp(search, "i") },
                variant: { $in: variants },
                endtime: { $gte: currentTimestamp },
                currency: "INR",
                ...filter,
                status: true
            }, {
                page,
                limit: parseInt(limit),
                // select: 'banner name variant coupon_code brief userlimit maxlimit usecouponcount discount_type discount tc',
                lean: true
            }).then((couponData) => {
                let finalarray = [];
                async.forEachSeries(couponData.docs, (coupon, next_coupon) => {
                    if (coupon.maxlimit > coupon.usecouponcount) {
                        finalarray.push(coupon);
                    }
                    next_coupon();
                }, () => {
                    return responseManager.onSuccess('Coupon list...', finalarray, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            let Timestamp = Date.now();
            let currentTimestamp = parseInt(Timestamp + 19800000);
            primary.model(constants.MODELS.productcoupons, productcouponModel).paginate({
                coupon_code: { '$regex': new RegExp(search, "i") },
                variant: { $in: variants },
                endtime: { $gte: currentTimestamp },
                currency: "USD",
                ...filter,
                status: true
            }, {
                page,
                limit: parseInt(limit),
                // select: 'banner name variant coupon_code brief userlimit maxlimit usecouponcount discount_type discount tc',
                lean: true
            }).then((couponData) => {
                let finalarray = [];
                async.forEachSeries(couponData.docs, (coupon, next_coupon) => {
                    if (coupon.maxlimit > coupon.usecouponcount) {
                        finalarray.push(coupon);
                    }
                    next_coupon();
                }, () => {
                    return responseManager.onSuccess('Coupon list...', finalarray, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        }
    }
}
exports.withoutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { search, variants, from } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (variants && Array.isArray(variants) && variants.length > 0) {
        if (from && from.trim() != '' && (from === 'web' || from === 'mobile')) {
            let filter = {};
            if (from === 'web') {
                filter.iswebview = true;
            } else if (from === 'mobile') {
                filter.ismobileview = true;
            }
            if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
                let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
                if (userData && userData != null && userData.status === true) {
                    if (userData.base_currency == 'INR') {
                        let Timestamp = Date.now();
                        let currentTimestamp = parseInt(Timestamp + 19800000);
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).find({
                            coupon_code: { '$regex': new RegExp(search, "i") },
                            variant: { $in: variants },
                            endtime: { $gte: currentTimestamp },
                            currency: "INR",
                            ...filter,
                            status: true
                        }).lean();
                        let finalarray = [];
                        async.forEachSeries(couponData, (coupon, next_coupon) => {
                            if (coupon.maxlimit > coupon.usecouponcount) {
                                finalarray.push(coupon);
                            }
                            next_coupon();
                        }, () => {
                            return responseManager.onSuccess('Coupon list...', finalarray, res);
                        });
                    } else {
                        let Timestamp = Date.now();
                        let currentTimestamp = parseInt(Timestamp + 19800000);
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).find({
                            coupon_code: { '$regex': new RegExp(search, "i") },
                            variant: { $in: variants },
                            endtime: { $gte: currentTimestamp },
                            currency: "USD",
                            ...filter,
                            status: true
                        }).lean();
                        let finalarray = [];
                        async.forEachSeries(couponData, (coupon, next_coupon) => {
                            if (coupon.maxlimit > coupon.usecouponcount) {
                                finalarray.push(coupon);
                            }
                            next_coupon();
                        }, () => {
                            return responseManager.onSuccess('Coupon list...', finalarray, res);
                        });
                    }
                } else {
                    return responseManager.unauthorisedRequest(res);
                }
            } else {
                if (req.country && req.country == 'IN') {
                    let Timestamp = Date.now();
                    let currentTimestamp = parseInt(Timestamp + 19800000);
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).find({
                        coupon_code: { '$regex': new RegExp(search, "i") },
                        variant: { $in: variants },
                        endtime: { $gte: currentTimestamp },
                        currency: "INR",
                        ...filter,
                        status: true
                    }).lean();
                    let finalarray = [];
                    async.forEachSeries(couponData, (coupon, next_coupon) => {
                        if (coupon.maxlimit > coupon.usecouponcount) {
                            finalarray.push(coupon);
                        }
                        next_coupon();
                    }, () => {
                        return responseManager.onSuccess('Coupon list...', finalarray, res);
                    });
                } else {
                    let Timestamp = Date.now();
                    let currentTimestamp = parseInt(Timestamp + 19800000);
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).find({
                        coupon_code: { '$regex': new RegExp(search, "i") },
                        variant: { $in: variants },
                        endtime: { $gte: currentTimestamp },
                        currency: "USD",
                        ...filter,
                        status: true
                    }).lean();
                    let finalarray = [];
                    async.forEachSeries(couponData, (coupon, next_coupon) => {
                        if (coupon.maxlimit > coupon.usecouponcount) {
                            finalarray.push(coupon);
                        }
                        next_coupon();
                    }, () => {
                        return responseManager.onSuccess('Coupon list...', finalarray, res);
                    });
                }
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid request...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid variants...!' }, res);
    }
}