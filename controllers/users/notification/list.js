const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const notificationModel = require('../../../models/notifications.model');
const couponModel = require('../../../models/coupons.model');
const productModel = require('../../../models/products.model');
const bannerModel = require('../../../models/banner.model');
const productcouponModel = require('../../../models/productcoupon.model');
exports.withpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            const { page, limit, language } = req.body;
            let selectkey = 'en_product_name mobile_banner';
            if(language && language.trim() != '' && language === 'gujarati'){
                selectkey = 'gu_product_name mobile_banner';
            }else if(language && language.trim() != '' && language === 'hindi'){
                selectkey = 'hi_product_name mobile_banner';
            }else if(language && language.trim() != '' && language === 'marathi'){
                selectkey = 'mr_product_name mobile_banner';
            }
            primary.model(constants.MODELS.notifications, notificationModel).paginate({
                to: new mongoose.Types.ObjectId(userData._id)
            }, {
                page,
                limit: parseInt(limit),
                populate: [
                    { path: 'couponid', model: primary.model(constants.MODELS.coupon, couponModel), select: 'banner name brief' },
                    { path: 'offerid', model: primary.model(constants.MODELS.banners, bannerModel), select: 'title banner bannertype' },
                    { path: 'productid', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                    { path: 'productcouponid', model: primary.model(constants.MODELS.productcoupons, productcouponModel), select: 'banner name brief' }
                ],
                sort : {_id : -1},
                lean: true
            }).then((notificationData) => {
                return responseManager.onSuccess('Notification Data...', notificationData, res);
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
exports.withoutpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let notificationData = await primary.model(constants.MODELS.notifications, notificationModel).find({ to: new mongoose.Types.ObjectId(userData._id) }).populate([
                { path: 'couponid', model: primary.model(constants.MODELS.coupon, couponModel), select: 'banner name brief' },
                { path: 'offerid', model: primary.model(constants.MODELS.banners, bannerModel), select: 'title banner bannertype' },
                { path: 'productid', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name mobile_banner' },
                { path: 'productcouponid', model: primary.model(constants.MODELS.productcoupons, productcouponModel), select: 'banner name brief' }
            ]).sort({_id : -1}).lean();
            return responseManager.onSuccess('Notification Data...', notificationData, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}