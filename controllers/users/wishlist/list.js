const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const wishlistModel = require('../../../models/wishlists.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const sizeModel = require('../../../models/sizes.model');
const cartModel = require('../../../models/carts.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, language } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let selectkey = 'en_product_name en_description bannerImage mobile_banner';
            if (language && language.trim() != '' && language === 'gujarati') {
                selectkey = 'gu_product_name gu_description bannerImage mobile_banner';
            } else if (language && language.trim() != '' && language === 'hindi') {
                selectkey = 'hi_product_name hi_description bannerImage mobile_banner';
            } else if (language && language.trim() != '' && language === 'marathi') {
                selectkey = 'mr_product_name mr_description bannerImage mobile_banner';
            }
            let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            let variantIds = [];
            if (wishlistData && wishlistData != null) {
                wishlistData.variants.forEach((variant) => {
                    variantIds.push(variant.variantId);
                });
            }
            if (userData.base_currency && userData.base_currency === 'INR') {
                primary.model(constants.MODELS.variant, variantModel).paginate({
                    _id: { $in: variantIds },
                    status: true
                }, {
                    page,
                    limit: parseInt(limit),
                    populate: [
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                    ],
                    select: '-usd_price -perpcs_usd_price -perpcs_usd_grossamount -usd_gross_amount -discount_usd_per -discount_usd_amount',
                    lean: true
                }).then((WishlistDetails) => {
                    async.forEachSeries(WishlistDetails.docs, (variant, next_variant) => {
                        if (cartData && cartData != null) {
                            let cartStatus = cartData.cartItem.some((obj) => obj.variantId.toString() === variant._id.toString());
                            variant.in_cart = cartStatus;
                        } else {
                            variant.in_cart = false;
                        }
                        next_variant();
                    }, () => {
                        return responseManager.onSuccess('WishlistDetails...', WishlistDetails, res);
                    })
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            } else {
                primary.model(constants.MODELS.variant, variantModel).paginate({
                    _id: { $in: variantIds },
                    status: true
                }, {
                    page,
                    limit: parseInt(limit),
                    populate: [
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                    ],
                    select: '-inr_price -perpcs_inr_price -perpcs_inr_grossamount -inr_gross_amount -discount_inr_per -discount_inr_amount',
                    lean: true
                }).then((WishlistDetails) => {
                    async.forEachSeries(WishlistDetails.docs, (variant, next_variant) => {
                        if (cartData && cartData != null) {
                            let cartStatus = cartData.cartItem.some((obj) => obj.variantId.toString() === variant._id.toString());
                            variant.in_cart = cartStatus;
                        } else {
                            variant.in_cart = false;
                        }
                        next_variant();
                    }, () => {
                        return responseManager.onSuccess('WishlistDetails...', WishlistDetails, res);
                    })
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        const { language } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let selectkey = 'en_product_name en_description bannerImage mobile_banner';
            if (language && language.trim() != '' && language === 'gujarati') {
                selectkey = 'gu_product_name gu_description bannerImage mobile_banner';
            } else if (language && language.trim() != '' && language === 'hindi') {
                selectkey = 'hi_product_name hi_description bannerImage mobile_banner';
            } else if (language && language.trim() != '' && language === 'marathi') {
                selectkey = 'mr_product_name mr_description bannerImage mobile_banner';
            }
            let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            if (userData.base_currency && userData.base_currency === 'INR') {
                if (wishlistData && wishlistData != null) {
                    async.forEachSeries(wishlistData.variants, (variant, next_variant) => {
                        (async () => {
                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                            ]).select('-usd_price -perpcs_usd_price -perpcs_usd_grossamount -usd_gross_amount -discount_usd_per -discount_usd_amount').lean();
                            variant.variantId = variantData;
                            if (cartData && cartData != null) {
                                let cartStatus = cartData.cartItem.some((obj) => obj.variantId.toString() === variant.variantId._id.toString());
                                variant.in_cart = cartStatus;
                            } else {
                                variant.in_cart = false;
                            }
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('WishlistDetails...', wishlistData, res);
                    })
                } else {
                    return responseManager.onSuccess('Your wishlist is empty...', {}, res);
                }
            } else {
                if (wishlistData && wishlistData != null) {
                    async.forEachSeries(wishlistData.variants, (variant, next_variant) => {
                        (async () => {
                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                            ]).select('-inr_price -perpcs_inr_price -perpcs_inr_grossamount -inr_gross_amount -discount_inr_per -discount_inr_amount').lean();
                            variant.variantId = variantData;
                            if (cartData && cartData != null) {
                                let cartStatus = cartData.cartItem.some((obj) => obj.variantId.toString() === variant.variantId._id.toString());
                                variant.in_cart = cartStatus;
                            } else {
                                variant.in_cart = false;
                            }
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('WishlistDetails...', wishlistData, res);
                    })
                } else {
                    return responseManager.onSuccess('Your wishlist is empty...', {}, res);
                }
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}