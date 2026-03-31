const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const productcouponModel = require('../../../models/productcoupon.model');
exports.getcouponfromvariant = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { variantid, from } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (variantid && variantid.trim() != '' && mongoose.Types.ObjectId.isValid(variantid)) {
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
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({
                            variant: new mongoose.Types.ObjectId(variantid),
                            endtime: { $gte: currentTimestamp },
                            currency: "INR",
                            ...filter,
                            status: true
                        }).select('banner name variant coupon_code brief userlimit maxlimit usecouponcount discount_type discount tc').lean();
                        if (couponData && couponData != null && couponData.maxlimit > couponData.usecouponcount) {
                            return responseManager.onSuccess('Coupon details...', couponData, res);
                        } else {
                            return responseManager.onSuccess('Coupon details...', {}, res);
                        }
                    } else {
                        let Timestamp = Date.now();
                        let currentTimestamp = parseInt(Timestamp + 19800000);
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({
                            variant: new mongoose.Types.ObjectId(variantid),
                            endtime: { $gte: currentTimestamp },
                            currency: "USD",
                            ...filter,
                            status: true
                        }).select('banner name variant coupon_code brief userlimit maxlimit usecouponcount discount_type discount tc').lean();
                        if (couponData && couponData != null && couponData.maxlimit > couponData.usecouponcount) {
                            return responseManager.onSuccess('Coupon details...', couponData, res);
                        } else {
                            return responseManager.onSuccess('Coupon details...', {}, res);
                        }
                    }
                } else {
                    return responseManager.unauthorisedRequest(res);
                }
            } else {
                if (req.country && req.country == 'IN') {
                    let Timestamp = Date.now();
                    let currentTimestamp = parseInt(Timestamp + 19800000);
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({
                        variant: new mongoose.Types.ObjectId(variantid),
                        endtime: { $gte: currentTimestamp },
                        currency: "INR",
                        ...filter,
                        status: true
                    }).select('banner name variant coupon_code brief userlimit maxlimit usecouponcount discount_type discount tc').lean();
                    if (couponData && couponData != null && couponData.maxlimit > couponData.usecouponcount) {
                        return responseManager.onSuccess('Coupon details...', couponData, res);
                    } else {
                        return responseManager.onSuccess('Coupon details...', {}, res);
                    }
                } else {
                    let Timestamp = Date.now();
                    let currentTimestamp = parseInt(Timestamp + 19800000);
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({
                        variant: new mongoose.Types.ObjectId(variantid),
                        endtime: { $gte: currentTimestamp },
                        currency: "USD",
                        ...filter,
                        status: true
                    }).select('banner name variant coupon_code brief userlimit maxlimit usecouponcount discount_type discount tc').lean();
                    if (couponData && couponData != null && couponData.maxlimit > couponData.usecouponcount) {
                        return responseManager.onSuccess('Coupon details...', couponData, res);
                    } else {
                        return responseManager.onSuccess('Coupon details...', {}, res);
                    }
                }
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid request...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid variant...!' }, res);
    }
}