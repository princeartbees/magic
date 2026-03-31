const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const cartModel = require('../../../models/carts.model');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const sizeModel = require('../../../models/sizes.model');
const addressModel = require('../../../models/address.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, language } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let selectkey = 'en_product_name en_description bannerImage mobile_banner cod is_free';
            if(language && language.trim() != '' && language === 'gujarati'){
                selectkey = 'gu_product_name gu_description bannerImage mobile_banner cod is_free';
            }else if(language && language.trim() != '' && language === 'hindi'){
                selectkey = 'hi_product_name hi_description bannerImage mobile_banner cod is_free';
            }else if(language && language.trim() != '' && language === 'marathi'){
                selectkey = 'mr_product_name mr_description bannerImage mobile_banner cod is_free';
            }
            let addressData = await primary.model(constants.MODELS.address, addressModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), select: true, status: true }).select('-status -select -createBy -createdAt -updatedAt -__v').lean();
            let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            if (cartData && cartData != null && cartData.cartItem.length > 0) {
                let cartDetails = [];
                let codstatus = true;
                async.forEachSeries(cartData.cartItem, (variant, next_variant) => {
                    (async () => {
                        if (userData.base_currency === 'INR') {
                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                            ]).select('stock inr_price inr_gross_amount').lean();
                            if (!(variantData.productId.cod)) {
                                codstatus = false;
                            }
                            let allSizeData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id), status: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                            variantData.sizeDetails = allSizeData;
                            variantData.quantity = parseInt(variant.quantity);
                            // variantData.inr_price = parseFloat(parseFloat(parseFloat(variantData.inr_price) * parseFloat(variantData.quantity)).toFixed(2));
                            // variantData.inr_gross_amount = parseFloat(parseFloat(parseFloat(variantData.inr_gross_amount) * parseFloat(variantData.quantity)).toFixed(2));
                            cartDetails.push(variantData);
                        } else {
                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                            ]).select('stock usd_price usd_gross_amount').lean();
                            if (!(variantData.productId.cod)) {
                                codstatus = false;
                            }
                            let allSizeData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id), status: true, internationalView: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                            variantData.sizeDetails = allSizeData;
                            variantData.quantity = parseInt(variant.quantity);
                            // variantData.usd_price = parseFloat(parseFloat(parseFloat(variantData.usd_price) * parseFloat(variantData.quantity)).toFixed(2));
                            // variantData.usd_gross_amount = parseFloat(parseFloat(parseFloat(variantData.usd_gross_amount) * parseFloat(variantData.quantity)).toFixed(2));
                            cartDetails.push(variantData);
                        }
                        next_variant();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    let obj = {
                        cartDetails: cartDetails.slice((page - 1) * limit, page * limit),
                        addressDetails: addressData,
                        codstatus: codstatus,
                        totalDocs: parseInt(cartDetails.length),
                        limit: parseInt(limit),
                        totalPages: parseInt(parseInt(cartDetails.length) / limit),
                        page: parseInt(page),
                        pagingCounter: parseInt(page),
                        hasPrevPage: (page > 1) ? true : false,
                        hasNextPage: (page < parseInt(parseInt(cartDetails.length) / limit)) ? true : false,
                        prevPage: (page > 1) ? (page - 1) : null,
                        nextPage: (page < parseInt(parseInt(cartDetails.length) / limit)) ? (page + 1) : null
                    };
                    return responseManager.onSuccess('Cart details...', obj, res);
                });
            } else {
                let cartDetails = {
                    cartDetails: [],
                    totalDocs: 0,
                    limit: 0,
                    totalPages: 0,
                    page: 0,
                    pagingCounter: 0,
                    hasPrevPage: false,
                    hasNextPage: false,
                    prevPage: null,
                    nextPage: null
                };
                return responseManager.onSuccess('Your cart is empty...', cartDetails, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}