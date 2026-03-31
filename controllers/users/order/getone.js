const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const orderModel = require('../../../models/orders.model');
const addressModel = require('../../../models/address.model');
const productModel = require('../../../models/products.model');
const sizeModel = require('../../../models/sizes.model');
const reviewModel = require('../../../models/reviews.model');
const async = require('async');
exports.getOne = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { orderid, language } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let selectkey = 'en_product_name en_description bannerImage mobile_banner';
            if(language && language.trim() != '' && language === 'gujarati'){
                selectkey = 'gu_product_name gu_description bannerImage mobile_banner';
            }else if(language && language.trim() != '' && language === 'hindi'){
                selectkey = 'hi_product_name hi_description bannerImage mobile_banner';
            }else if(language && language.trim() != '' && language === 'marathi'){
                selectkey = 'mr_product_name mr_description bannerImage mobile_banner';
            }
            if (orderid && orderid.trim() != '' && orderid != null && mongoose.Types.ObjectId.isValid(orderid)) {
                let orderData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).populate({ path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' }).select('-paymentId -payment_type -createBy -updateBy -createdAt -updatedAt -__v').lean();
                if (orderData && orderData != null) {
                    async.forEachSeries(orderData.variants, (variant, next_variant) => {
                        (async () => {
                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                            ]).select('productId sizeId').lean();
                            let reviewExist = await primary.model(constants.MODELS.review, reviewModel).findOne({variantid : new mongoose.Types.ObjectId(variant.variantId), createBy : new mongoose.Types.ObjectId(userData._id)}).lean();
                            if(reviewExist && reviewExist != null){
                                variantData.review = true;
                            }else{
                                variantData.review = false;
                            }
                            variant.variantId = variantData;
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('Order details...', orderData, res);
                    });
                } else {
                    return responseManager.badrequest({ message: 'Invalid orderid to get order details...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid orderid to get order details...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}