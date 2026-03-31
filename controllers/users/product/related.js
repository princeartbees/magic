const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const reviewModel = require('../../../models/reviews.model');
const wishlistModel = require('../../../models/wishlists.model');
const cartModel = require('../../../models/carts.model');
const sizeModel = require('../../../models/sizes.model');
const async = require('async');
async function containsObject(obj, list) {
    return list.some(elem => elem._id.toString() === obj._id.toString());
};
exports.relatedproduct = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { variantid, language} = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let selectkey = 'en_product_name bannerImage iscombo combo_quantity otherpath';
    if(language && language.trim() != '' && language === 'gujarati'){
        selectkey = 'gu_product_name bannerImage iscombo combo_quantity otherpath';
    }else if(language && language.trim() != '' && language === 'hindi'){
        selectkey = 'hi_product_name bannerImage iscombo combo_quantity otherpath';
    }else if(language && language.trim() != '' && language === 'marathi'){
        selectkey = 'mr_product_name bannerImage iscombo combo_quantity otherpath';
    }
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            if (variantid && variantid.trim() != '' && mongoose.Types.ObjectId.isValid(variantid)) {
                if (userData.base_currency === 'INR') {
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                    let variantarray = await primary.model(constants.MODELS.variant, variantModel).find({ _id: { $ne: new mongoose.Types.ObjectId(variantid) }, status: true, productId: new mongoose.Types.ObjectId(variantData.productId) }).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                    ]).select('stock perpcs_inr_price perpcs_inr_grossamount search_tag').lean();
                    let finalvariantarray = [];
                    async.forEachSeries(variantarray, (product, next_product) => {
                        (async () => {
                            let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(product._id)});
                            product.customerreview = customerreview;
                            let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                { $match: { variantid: new mongoose.Types.ObjectId(product._id) } },
                                { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                            ]);
                            let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(product._id) }));
                            if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                                product.averageRating = averageRating;
                            } else {
                                product.averageRating = '0.0';
                            }
                            if (wishlistData && wishlistData != null) {
                                let wishlistStatus = wishlistData.variants.some((obj) => obj.variantId.toString() === product._id.toString());
                                product.in_wishlist = wishlistStatus;
                            } else {
                                product.in_wishlist = false;
                            }
                            if (cartData && cartData != null && cartData.cartItem.length > 0) {
                                let exist = cartData.cartItem.some((item) => item.variantId.toString() === product._id.toString());
                                product.in_cart = exist;
                            } else {
                                product.in_cart = false;
                            }
                            finalvariantarray.push(product);
                            next_product();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, async () => {
                        let webviewproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true }).select('_id').lean();
                        let bestseller = await primary.model(constants.MODELS.variant, variantModel).find({ productId: { $in: webviewproduct }, status: true }).populate([
                            { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                        ]).sort({ orderCount: -1 }).select('stock perpcs_inr_price perpcs_inr_grossamount search_tag').lean();
                        async.forEachSeries(bestseller, (variant, next_variant) => {
                            (async () => {
                                if (! await (containsObject(variant, variantarray)) && variant._id.toString() != variantid.toString()) {
                                    let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                                    variant.customerreview = customerreview;
                                    let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                        { $match: { variantid: new mongoose.Types.ObjectId(variant._id) } },
                                        { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                    ]);
                                    let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variant._id) });
                                    if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                        let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                                        variant.averageRating = averageRating;
                                    } else {
                                        variant.averageRating = '0.0';
                                    }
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
                                    finalvariantarray.push(variant);
                                }
                                next_variant();
                            })().catch((error) => {
                                return responseManager.onError(error, res);
                            });
                        }, () => {
                            return responseManager.onSuccess('Related product data...', finalvariantarray, res);
                        });
                    });
                } else {
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                    let variantarray = await primary.model(constants.MODELS.variant, variantModel).find({ _id: { $ne: new mongoose.Types.ObjectId(variantid) }, status: true, productId: new mongoose.Types.ObjectId(variantData.productId), internationalView: true }).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                    ]).select('stock perpcs_usd_price perpcs_usd_grossamount search_tag').lean();
                    let finalvariantarray = [];
                    async.forEachSeries(variantarray, (product, next_product) => {
                        (async () => {
                            let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(product._id)});
                            product.customerreview = customerreview;
                            let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                { $match: { variantid: new mongoose.Types.ObjectId(product._id) } },
                                { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                            ]);
                            let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(product._id) }));
                            if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                                product.averageRating = averageRating;
                            } else {
                                product.averageRating = '0.0';
                            }
                            if (wishlistData && wishlistData != null) {
                                let wishlistStatus = wishlistData.variants.some((obj) => obj.variantId.toString() === product._id.toString());
                                product.in_wishlist = wishlistStatus;
                            } else {
                                product.in_wishlist = false;
                            }
                            if (cartData && cartData != null && cartData.cartItem.length > 0) {
                                let exist = cartData.cartItem.some((item) => item.variantId.toString() === product._id.toString());
                                product.in_cart = exist;
                            } else {
                                product.in_cart = false;
                            }
                            finalvariantarray.push(product);
                            next_product();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, async () => {
                        let webviewproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true, isinternationalView: true }).select('_id').lean();
                        let bestseller = await primary.model(constants.MODELS.variant, variantModel).find({ productId: { $in: webviewproduct }, status: true, internationalView: true }).populate([
                            { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                        ]).sort({ orderCount: -1 }).select('stock perpcs_usd_price perpcs_usd_grossamount search_tag').lean();
                        async.forEachSeries(bestseller, (variant, next_variant) => {
                            (async () => {
                                if (! await (containsObject(variant, variantarray)) && variant._id.toString() != variantid.toString()) {
                                    let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                                    variant.customerreview = customerreview;
                                    let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                        { $match: { variantid: new mongoose.Types.ObjectId(variant._id) } },
                                        { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                    ]);
                                    let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variant._id) });
                                    if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                        let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
                                        variant.averageRating = averageRating;
                                    } else {
                                        variant.averageRating = '0.0';
                                    }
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
                                    finalvariantarray.push(variant);
                                }
                                next_variant();
                            })().catch((error) => {
                                return responseManager.onError(error, res);
                            });
                        }, () => {
                            return responseManager.onSuccess('Related product data...', finalvariantarray, res);
                        });
                    });
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid variantid...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        if (variantid && variantid.trim() != '' && mongoose.Types.ObjectId.isValid(variantid)) {
            if (req.country && req.country == 'IN') {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                let variantarray = await primary.model(constants.MODELS.variant, variantModel).find({ _id: { $ne: new mongoose.Types.ObjectId(variantid) }, status: true, productId: new mongoose.Types.ObjectId(variantData.productId) }).populate([
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                ]).select('stock perpcs_inr_price perpcs_inr_grossamount search_tag').lean();
                let finalvariantarray = [];
                async.forEachSeries(variantarray, (product, next_product) => {
                    (async () => {
                        let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(product._id)});
                        product.customerreview = customerreview;
                        let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                            { $match: { variantid: new mongoose.Types.ObjectId(product._id) } },
                            { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                        ]);
                        let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(product._id) }));
                        if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                            let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                            product.averageRating = averageRating;
                        } else {
                            product.averageRating = '0.0';
                        }
                        product.in_wishlist = false;
                        product.in_cart = false;
                        finalvariantarray.push(product);
                        next_product();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, async () => {
                    let webviewproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true }).select('_id').lean();
                    let bestseller = await primary.model(constants.MODELS.variant, variantModel).find({ productId: { $in: webviewproduct }, status: true }).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                    ]).sort({ orderCount: -1 }).select('stock perpcs_inr_price perpcs_inr_grossamount search_tag').lean();
                    async.forEachSeries(bestseller, (variant, next_variant) => {
                        (async () => {
                            if (! await (containsObject(variant, variantarray)) && variant._id.toString() != variantid.toString()) {
                                let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                                variant.customerreview = customerreview;
                                let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                    { $match: { variantid: new mongoose.Types.ObjectId(variant._id) } },
                                    { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                ]);
                                let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variant._id) });
                                if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                    let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                                    variant.averageRating = averageRating;
                                } else {
                                    variant.averageRating = '0.0';
                                }
                                variant.in_wishlist = false;
                                variant.in_cart = false;
                                finalvariantarray.push(variant);
                            }
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('Related product data...', finalvariantarray, res);
                    });
                });
            } else {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                let variantarray = await primary.model(constants.MODELS.variant, variantModel).find({ _id: { $ne: new mongoose.Types.ObjectId(variantid) }, status: true, productId: new mongoose.Types.ObjectId(variantData.productId), internationalView: true }).populate([
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                ]).select('stock perpcs_usd_price perpcs_usd_grossamount search_tag').lean();
                let finalvariantarray = [];
                async.forEachSeries(variantarray, (product, next_product) => {
                    (async () => {
                        let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(product._id)});
                        product.customerreview = customerreview;
                        let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                            { $match: { variantid: new mongoose.Types.ObjectId(product._id) } },
                            { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                        ]);
                        let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(product._id) }));
                        if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                            let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                            product.averageRating = averageRating;
                        } else {
                            product.averageRating = '0.0';
                        }
                        product.in_wishlist = false;
                        product.in_cart = false;
                        finalvariantarray.push(product);
                        next_product();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, async () => {
                    let webviewproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true, isinternationalView: true }).select('_id').lean();
                    let bestseller = await primary.model(constants.MODELS.variant, variantModel).find({ productId: { $in: webviewproduct }, status: true, internationalView: true }).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }]).sort({ orderCount: -1 }).select('stock perpcs_usd_price perpcs_usd_grossamount search_tag').lean();
                    async.forEachSeries(bestseller, (variant, next_variant) => {
                        (async () => {
                            if (! await (containsObject(variant, variantarray)) && variant._id.toString() != variantid.toString()) {
                                let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                                variant.customerreview = customerreview;
                                let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                    { $match: { variantid: new mongoose.Types.ObjectId(variant._id) } },
                                    { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                ]);
                                let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variant._id) });
                                if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                    let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
                                    variant.averageRating = averageRating;
                                } else {
                                    variant.averageRating = '0.0';
                                }
                                variant.in_wishlist = false;
                                variant.in_cart = false;
                                finalvariantarray.push(variant);
                            }
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('Related product data...', finalvariantarray, res);
                    });
                });
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid variantid...!' }, res);
        }
    }
}