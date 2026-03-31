const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const sizeModel = require('../../../models/sizes.model');
const wishlistModel = require('../../../models/wishlists.model');
const cartModel = require('../../../models/carts.model');
const reviewModel = require('../../../models/reviews.model');
const async = require('async');
exports.getbestsellerproduct = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, sortBy, startprice, endprice, rating, from, language} = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let Rating = 0;
    if(rating && Number.isInteger(rating) && rating > 0){
        Rating = rating;
    }
    let productids = [];
    if(from && from == 'web'){
        let productData = await primary.model(constants.MODELS.product, productModel).find({status : true, iswebview : true}).lean();
        productData.forEach((product) => {
            productids.push(product._id);
        });
    }else if(from && from == 'mobile'){
        let productData = await primary.model(constants.MODELS.product, productModel).find({status : true, ismobileview : true}).lean();
        productData.forEach((product) => {
            productids.push(product._id);
        });
    }
    // let sortobj = {};
    let selectkey = 'en_product_name bannerImage mobile_banner iscombo combo_quantity otherpath';
    if(language && language.trim() != '' && language === 'gujarati'){
        selectkey = 'gu_product_name bannerImage mobile_banner iscombo combo_quantity otherpath';
    }else if(language && language.trim() != '' && language === 'hindi'){
        selectkey = 'hi_product_name bannerImage mobile_banner iscombo combo_quantity otherpath';
    }else if(language && language.trim() != '' && language === 'marathi'){
        selectkey = 'mr_product_name bannerImage mobile_banner iscombo combo_quantity otherpath';
    }
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let filter = {};
            let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            if (userData && userData.base_currency === 'INR') {
                // if (sortBy === 'DLTH') {
                //     sortobj = {orderCount: -1, discount_inr_amount : 1};
                // } else if (sortBy === 'DHTL') {
                //     sortobj = {orderCount: -1, discount_inr_amount : -1};
                // } else if (sortBy === 'PLTH') {
                //     sortobj = {orderCount: -1, inr_gross_amount : 1};
                // } else if (sortBy === 'PHTL') {
                //     sortobj = {orderCount: -1, inr_gross_amount : -1};
                // }
                if (!isNaN(startprice) && Number.isInteger(startprice) && endprice && !isNaN(endprice) && Number.isInteger(endprice)) {
                    filter = {
                        $and: [
                            { perpcs_inr_grossamount: { $gte: startprice } },
                            { perpcs_inr_grossamount: { $lte: endprice } },
                        ]
                    };
                }
                primary.model(constants.MODELS.variant, variantModel).paginate({
                    productId : { $in : productids},
                    averageRating: { $gte: Rating },
                    ...filter,
                    status: true
                }, {
                    page,
                    limit: parseInt(limit),
                    sort: {orderCount: -1},
                    populate: [
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey},
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                    ],
                    select: '-usd_price -perpcs_usd_price -perpcs_usd_grossamount -usd_gross_amount -discount_usd_per -discount_usd_amount',
                    lean: true
                }).then((variantData) => {
                    async.forEachSeries(variantData.docs, (variant, next_variant) => {
                        (async () => {
                            let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                            variant.customerreview = customerreview;
                            if (wishlistData && wishlistData != null) {
                                let wishlistStatus = wishlistData.variants.some((obj) => obj.variantId.toString() === variant._id.toString());
                                variant.in_wishlist = wishlistStatus;
                            } else {
                                variant.in_wishlist = false;
                            }
                            if (cartData && cartData != null && cartData.cartItem.length > 0) {
                                let exist = cartData.cartItem.some((item) => item.variantId.toString() === variant._id.toString());
                                variant.in_cart = exist;
                            } else {
                                variant.in_cart = false;
                            }
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        if (sortBy === 'DLTH') {
                            variantData.docs.sort((a, b) => a.discount_inr_amount - b.discount_inr_amount);
                        } else if (sortBy === 'DHTL') {
                            variantData.docs.sort((a, b) => b.discount_inr_amount - a.discount_inr_amount);
                        } else if (sortBy === 'PLTH') {
                            variantData.docs.sort((a, b) => a.perpcs_inr_grossamount - b.perpcs_inr_grossamount);
                        } else if (sortBy === 'PHTL') {
                            variantData.docs.sort((a, b) => b.perpcs_inr_grossamount - a.perpcs_inr_grossamount);
                        }
                        return responseManager.onSuccess('Best seller Product list...', variantData, res);
                    });
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            } else {
                // if (sortBy === 'DLTH') {
                //     sortobj = {discount_usd_amount : 1,orderCount: -1};
                // } else if (sortBy === 'DHTL') {
                //     sortobj = {discount_usd_amount : -1,orderCount: -1};
                // } else if (sortBy === 'PLTH') {
                //     sortobj = {usd_gross_amount : 1,orderCount: -1};
                // } else if (sortBy === 'PHTL') {
                //     sortobj = {usd_gross_amount : -1,orderCount: -1};
                // }
                if (!isNaN(startprice) && Number.isInteger(startprice) && endprice && !isNaN(endprice) && Number.isInteger(endprice)) {
                    filter = {
                        $and: [
                            { perpcs_usd_grossamount: { $gte: startprice } },
                            { perpcs_usd_grossamount: { $lte: endprice } },
                        ]
                    };
                }
                primary.model(constants.MODELS.variant, variantModel).paginate({
                    productId : { $in : productids},
                    averageRating: { $gte: Rating },
                    internationalView : true,
                    ...filter,
                    status: true
                }, {
                    page,
                    limit: parseInt(limit),
                    sort: {orderCount: -1},
                    populate: [
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey},
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                    ],
                    select: '-inr_price -perpcs_inr_price -perpcs_inr_grossamount -inr_gross_amount -discount_inr_per -discount_inr_amount',
                    lean: true
                }).then((variantData) => {
                    async.forEachSeries(variantData.docs, (variant, next_variant) => {
                        (async () => {
                            let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                            variant.customerreview = customerreview;
                            if (wishlistData && wishlistData != null) {
                                let wishlistStatus = wishlistData.variants.some((obj) => obj.variantId.toString() === variant._id.toString());
                                variant.in_wishlist = wishlistStatus;
                            } else {
                                variant.in_wishlist = false;
                            }
                            if (cartData && cartData != null && cartData.cartItem.length > 0) {
                                let exist = cartData.cartItem.some((item) => item.variantId.toString() === variant._id.toString());
                                variant.in_cart = exist;
                            } else {
                                variant.in_cart = false;
                            }
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        if (sortBy === 'DLTH') {
                            variantData.docs.sort((a, b) => a.discount_usd_amount - b.discount_usd_amount);
                        } else if (sortBy === 'DHTL') {
                            variantData.docs.sort((a, b) => b.discount_usd_amount - a.discount_usd_amount);
                        } else if (sortBy === 'PLTH') {
                            variantData.docs.sort((a, b) => a.perpcs_usd_grossamount - b.perpcs_usd_grossamount);
                        } else if (sortBy === 'PHTL') {
                            variantData.docs.sort((a, b) => b.perpcs_usd_grossamount - a.perpcs_usd_grossamount);
                        }
                        return responseManager.onSuccess('Best seller Product list...', variantData, res);
                    });
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        let filter = {};
        if (req.country && req.country == 'IN') {
            // if (sortBy === 'DLTH') {
            //     sortobj = {discount_inr_amount : 1,orderCount: -1};
            // } else if (sortBy === 'DHTL') {
            //     sortobj = {discount_inr_amount : -1,orderCount: -1};
            // } else if (sortBy === 'PLTH') {
            //     sortobj = {inr_gross_amount : 1,orderCount: -1};
            // } else if (sortBy === 'PHTL') {
            //     sortobj = {inr_gross_amount : -1,orderCount: -1};
            // }
            if (!isNaN(startprice) && Number.isInteger(startprice) && endprice && !isNaN(endprice) && Number.isInteger(endprice)) {
                filter = {
                    $and: [
                        { perpcs_inr_grossamount: { $gte: startprice } },
                        { perpcs_inr_grossamount: { $lte: endprice } },
                    ]
                };
            }
            primary.model(constants.MODELS.variant, variantModel).paginate({
                productId : { $in : productids},
                averageRating: { $gte: Rating },
                ...filter,
                status: true
            }, {
                page,
                limit: parseInt(limit),
                sort: {orderCount: -1},
                populate: [
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                ],
                select: '-usd_price -perpcs_usd_price -perpcs_usd_grossamount -usd_gross_amount -discount_usd_per -discount_usd_amount',
                lean: true
            }).then((variantData) => {
                async.forEachSeries(variantData.docs, (variant, next_variant) => {
                    (async () => {
                        let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                        variant.customerreview = customerreview;
                        variant.in_wishlist = false;
                        variant.in_cart = false;
                        next_variant();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    if (sortBy === 'DLTH') {
                        variantData.docs.sort((a, b) => a.discount_inr_amount - b.discount_inr_amount);
                    } else if (sortBy === 'DHTL') {
                        variantData.docs.sort((a, b) => b.discount_inr_amount - a.discount_inr_amount);
                    } else if (sortBy === 'PLTH') {
                        variantData.docs.sort((a, b) => a.perpcs_inr_grossamount - b.perpcs_inr_grossamount);
                    } else if (sortBy === 'PHTL') {
                        variantData.docs.sort((a, b) => b.perpcs_inr_grossamount - a.perpcs_inr_grossamount);
                    }
                    return responseManager.onSuccess('Best seller Product list...', variantData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        }else{
            // if (sortBy === 'DLTH') {
            //     sortobj = {discount_usd_amount : 1,orderCount: -1};
            // } else if (sortBy === 'DHTL') {
            //     sortobj = {discount_usd_amount : -1,orderCount: -1};
            // } else if (sortBy === 'PLTH') {
            //     sortobj = {usd_gross_amount : 1,orderCount: -1};
            // } else if (sortBy === 'PHTL') {
            //     sortobj = {usd_gross_amount : -1,orderCount: -1};
            // }
            if (!isNaN(startprice) && Number.isInteger(startprice) && endprice && !isNaN(endprice) && Number.isInteger(endprice)) {
                filter = {
                    $and: [
                        { perpcs_usd_grossamount: { $gte: startprice } },
                        { perpcs_usd_grossamount: { $lte: endprice } },
                    ]
                };
            }
            primary.model(constants.MODELS.variant, variantModel).paginate({
                productId : { $in : productids},
                averageRating: { $gte: Rating },
                internationalView : true,
                ...filter,
                status: true
            }, {
                page,
                limit: parseInt(limit),
                sort: {orderCount: -1},
                populate: [
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey},
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                ],
                select: '-inr_price -perpcs_inr_price -perpcs_inr_grossamount -inr_gross_amount -discount_inr_per -discount_inr_amount',
                lean: true
            }).then((variantData) => {
                async.forEachSeries(variantData.docs, (variant, next_variant) => {
                    (async () => {
                        let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                        variant.customerreview = customerreview;
                        variant.in_wishlist = false;
                        variant.in_cart = false;
                        next_variant();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    if (sortBy === 'DLTH') {
                        variantData.docs.sort((a, b) => a.discount_usd_amount - b.discount_usd_amount);
                    } else if (sortBy === 'DHTL') {
                        variantData.docs.sort((a, b) => b.discount_usd_amount - a.discount_usd_amount);
                    } else if (sortBy === 'PLTH') {
                        variantData.docs.sort((a, b) => a.perpcs_usd_grossamount - b.perpcs_usd_grossamount);
                    } else if (sortBy === 'PHTL') {
                        variantData.docs.sort((a, b) => b.perpcs_usd_grossamount - a.perpcs_usd_grossamount);
                    }
                    return responseManager.onSuccess('Best seller Product list...', variantData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        }
    }
}