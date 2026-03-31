const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productcouponModel = require('../../../models/productcoupon.model');
const firebaseHelper = require('../../../config/firebaseadmin');
const usersModel = require('../../../models/users.model');
const notificationModel = require('../../../models/notifications.model');
const orderModel = require('../../../models/orders.model');
const async = require('async');
exports.saveCoupon = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { couponid, banner, name, variant, coupon_code, brief, userlimit, maxlimit, discount_type, discount, currency, starttime, endtime, iswebview, ismobileview, tc } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (name && name != null && name.trim() != '') {
                if (variant && variant.trim() != '' && variant != null && mongoose.Types.ObjectId.isValid(variant)) {
                    if (coupon_code && coupon_code != null && coupon_code.trim() != '') {
                        if (currency && currency.trim() != '' && (currency === 'INR' || currency === 'USD')) {
                            if (iswebview === true || iswebview === false) {
                                if (ismobileview === true || ismobileview === false) {
                                    if (brief && brief.trim() != '' && brief != null) {
                                        if (discount_type && discount_type.trim() != '' && discount_type != null && (discount_type === 'percentage' || discount_type === 'amount')) {
                                            if (discount && !(isNaN(discount)) && Number.isInteger(discount) && ((discount_type === 'percentage' && discount > 0 && discount <= 100) || (discount_type === 'amount' && discount > 0))) {
                                                if (starttime && starttime.trim() != '' && starttime != null) {
                                                    if (endtime && endtime.trim() != '' && endtime != null) {
                                                        if (userlimit && userlimit.trim() != '' && (userlimit === 'single' || userlimit === 'multiple')) {
                                                            if (maxlimit && !(isNaN(maxlimit)) && Number.isInteger(maxlimit) && maxlimit > 0) {
                                                                const start_date = starttime.split('-');
                                                                const end_date = endtime.split('-');
                                                                const startDateTimestamp = parseInt(new Date(start_date[2] + '-' + start_date[1] + '-' + start_date[0] + 'T00:00:00.000Z').getTime());
                                                                const endDateTimestamp = parseInt(new Date(end_date[2] + '-' + end_date[1] + '-' + end_date[0] + 'T23:59:59.999Z').getTime());
                                                                if (startDateTimestamp < endDateTimestamp) {
                                                                    if (couponid && couponid.trim() != '' && couponid != null && mongoose.Types.ObjectId.isValid(couponid)) {
                                                                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findById(couponid).lean();
                                                                        if (couponData && couponData != null) {
                                                                            let existCoupon = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(couponid) }, $or: [{ coupon_code: coupon_code }, { variant: new mongoose.Types.ObjectId(variant) }] }).lean();
                                                                            if (existCoupon && existCoupon != null) {
                                                                                return responseManager.badrequest({ message: 'Coupon code or variant already exist with coupon..!' }, res);
                                                                            } else {
                                                                                if (couponData.coupon_code != coupon_code) {
                                                                                    let orderExistwithcoupon = await primary.model(constants.MODELS.order, orderModel).findOne({ "variants.ps_code": couponData.coupon_code }).lean();
                                                                                    if (orderExistwithcoupon == null) {
                                                                                        let updateobj = {
                                                                                            banner: (banner && banner.trim() != '') ? banner : '',
                                                                                            name: name,
                                                                                            variant: variant,
                                                                                            coupon_code: coupon_code.trim(),
                                                                                            currency: currency,
                                                                                            brief: brief,
                                                                                            userlimit: userlimit,
                                                                                            maxlimit: maxlimit,
                                                                                            discount_type: discount_type.trim(),
                                                                                            discount: discount,
                                                                                            starttime: startDateTimestamp,
                                                                                            endtime: endDateTimestamp,
                                                                                            iswebview: iswebview,
                                                                                            ismobileview: ismobileview,
                                                                                            tc: (tc && tc.trim() != '') ? tc : '',
                                                                                            updateBy: new mongoose.Types.ObjectId(adminData._id)
                                                                                        };
                                                                                        await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(couponData._id, updateobj);
                                                                                        let update = await primary.model(constants.MODELS.productcoupons, productcouponModel).findById(couponid).lean();
                                                                                        return responseManager.onSuccess('Coupon details updated successfully...', update, res);
                                                                                    } else {
                                                                                        return responseManager.badrequest({ message: 'This coupon already used you can not change coupon code...!' }, res);
                                                                                    }
                                                                                } else {
                                                                                    let updateobj = {
                                                                                        banner: (banner && banner.trim() != '') ? banner : '',
                                                                                        name: name,
                                                                                        variant: variant,
                                                                                        coupon_code: coupon_code.trim(),
                                                                                        currency: currency,
                                                                                        brief: brief,
                                                                                        userlimit: userlimit,
                                                                                        maxlimit: maxlimit,
                                                                                        discount_type: discount_type.trim(),
                                                                                        discount: discount,
                                                                                        starttime: startDateTimestamp,
                                                                                        endtime: endDateTimestamp,
                                                                                        iswebview: iswebview,
                                                                                        ismobileview: ismobileview,
                                                                                        tc: (tc && tc.trim() != '') ? tc : '',
                                                                                        updateBy: new mongoose.Types.ObjectId(adminData._id)
                                                                                    };
                                                                                    await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(couponData._id, updateobj);
                                                                                    let update = await primary.model(constants.MODELS.productcoupons, productcouponModel).findById(couponid).lean();
                                                                                    return responseManager.onSuccess('Coupon details updated successfully...', update, res);
                                                                                }
                                                                            }
                                                                        } else {
                                                                            return responseManager.badrequest({ message: 'Invalid couponid...!' }, res);
                                                                        }
                                                                    } else {
                                                                        let checkExist = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ $or: [{ coupon_code: coupon_code }, { variant: new mongoose.Types.ObjectId(variant) }] }).lean();
                                                                        if (checkExist && checkExist != null) {
                                                                            return responseManager.badrequest({ message: 'Coupon code or variant already exist with coupon..!' }, res);
                                                                        } else {
                                                                            let obj = {
                                                                                banner: (banner && banner.trim() != '') ? banner : '',
                                                                                name: name,
                                                                                variant: variant,
                                                                                coupon_code: coupon_code.trim(),
                                                                                brief: brief,
                                                                                currency: currency,
                                                                                userlimit: userlimit,
                                                                                maxlimit: maxlimit,
                                                                                discount_type: discount_type.trim(),
                                                                                discount: discount,
                                                                                starttime: startDateTimestamp,
                                                                                endtime: endDateTimestamp,
                                                                                iswebview: iswebview,
                                                                                ismobileview: ismobileview,
                                                                                tc: (tc && tc.trim() != '') ? tc : '',
                                                                                createBy: new mongoose.Types.ObjectId(adminData._id),
                                                                                updateBy: new mongoose.Types.ObjectId(adminData._id),
                                                                                createAtTimestamp: Date.now()
                                                                            };
                                                                            let newCoupon = await primary.model(constants.MODELS.productcoupons, productcouponModel).create(obj);
                                                                            let allusers = await primary.model(constants.MODELS.users, usersModel).find({ status: true, email_verified: true, base_currency: currency }).lean();
                                                                            if (allusers && allusers.length > 0 && ismobileview === true) {
                                                                                async.forEachSeries(allusers, (user, next_user) => {
                                                                                    (async () => {
                                                                                        if (user.fcm_token && user.fcm_token != '' && user.fcm_token != null && user.fcm_token != undefined) {
                                                                                            let firebasepayload = {
                                                                                                token: user.fcm_token,
                                                                                                notification: {
                                                                                                    title: 'New Amazing Coupon is now available for limited users lets grab it.',
                                                                                                    body: 'Hey ! New Amazing Coupon is now available for limited users lets grab it.'
                                                                                                },
                                                                                                data: {
                                                                                                    click_action: 'FLUTTER_NOTIFICATION_CLICK',
                                                                                                    banner: obj.banner.toString(),
                                                                                                    fromid: req.token.adminId.toString(),
                                                                                                    toid: user._id.toString(),
                                                                                                    fromusername: "Magics Hair Care Admin",
                                                                                                    timestamp: Date.now().toString(),
                                                                                                    productcouponid: newCoupon._id.toString(),
                                                                                                    type: 'onnewcouponadd'
                                                                                                }
                                                                                            };
                                                                                            firebaseHelper.sendNotification(user.fcm_token, firebasepayload);
                                                                                            let notificationdata = {
                                                                                                from: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                to: new mongoose.Types.ObjectId(user._id),
                                                                                                title: 'New Amazing Coupon is now available for limited users lets grab it.',
                                                                                                body: 'Hey ! New Amazing Coupon is now available for limited users lets grab it.',
                                                                                                banner: obj.banner.toString(),
                                                                                                fromusername: "Magics Hair Care Admin",
                                                                                                timestamp: Date.now().toString(),
                                                                                                type: 'onnewcouponadd',
                                                                                                productcouponid: new mongoose.Types.ObjectId(newCoupon._id)
                                                                                            };
                                                                                            await primary.model(constants.MODELS.notifications, notificationModel).create(notificationdata);
                                                                                            next_user();
                                                                                        } else {
                                                                                            next_user();
                                                                                        }
                                                                                    })().catch((error) => { });
                                                                                }, () => {
                                                                                    return responseManager.onSuccess('Coupon added successfully...', 1, res);
                                                                                });
                                                                            } else {
                                                                                return responseManager.onSuccess('Coupon added successfully...', 1, res);
                                                                            }
                                                                        }
                                                                    }
                                                                } else {
                                                                    return responseManager.badrequest({ message: 'Expiredate must be greater then to start date...!' }, res);
                                                                }
                                                            } else {
                                                                return responseManager.badrequest({ message: 'Invalid maxlimit...!' }, res);
                                                            }
                                                        } else {
                                                            return responseManager.badrequest({ message: 'Invalid userlimit...!' }, res);
                                                        }
                                                    } else {
                                                        return responseManager.badrequest({ message: 'Invalid end date...!' }, res);
                                                    }
                                                } else {
                                                    return responseManager.badrequest({ message: 'Invalid start date...!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Invalid discount...!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Invalid discount_type...!' }, res);
                                        }

                                    } else {
                                        return responseManager.badrequest({ message: 'Invalid brief for coupon...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Invalid mobileview status...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid webview status...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid currency for coupon...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid coupon code...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Please select variant...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid coupon name...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}