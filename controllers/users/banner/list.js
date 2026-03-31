const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const sizeModel = require('../../../models/sizes.model');
const bannerModel = require('../../../models/banner.model');
const reviewModel = require('../../../models/reviews.model');
const async = require('async');
exports.getbannerlist = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let bannerData = await primary.model(constants.MODELS.banners, bannerModel).find({ status: true }).sort({ _id: -1 }).lean();
    return responseManager.onSuccess('Banner list...', bannerData, res);
};
exports.getbannervariants = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { bannerid, language } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (bannerid && bannerid.trim() != '' && mongoose.Types.ObjectId.isValid(bannerid)) {
        let selectkey = 'en_product_name mobile_banner iscombo ismobileview';
        if(language && language.trim() != '' && language === 'gujarati'){
            selectkey = 'gu_product_name mobile_banner iscombo ismobileview';
        }else if(language && language.trim() != '' && language === 'hindi'){
            selectkey = 'hi_product_name mobile_banner iscombo ismobileview';
        }else if(language && language.trim() != '' && language === 'marathi'){
            selectkey = 'mr_product_name mobile_banner iscombo ismobileview';
        }
        if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
            let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
            if (userData && userData != null && userData.status === true) {
                if (userData && userData.base_currency === 'INR') {
                    let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ _id: { $in: bannerData.variantid }, status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey }).select('inr_price perpcs_inr_price perpcs_inr_grossamount inr_gross_amount discount_inr_per').lean();
                    let finalvariantarray = [];
                    async.forEachSeries(variantData, (variant, next_variant) => {
                        (async () => {
                            if (variant.productId.ismobileview === true) {
                                let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                                variant.customerreview = customerreview;
                                let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                    { $match: { variantid: new mongoose.Types.ObjectId(variant._id) } },
                                    { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                ]);
                                let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variant._id) }));
                                if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                    let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                                    variant.averageRating = averageRating;
                                } else {
                                    variant.averageRating = '0.0';
                                }
                                finalvariantarray.push(variant);
                            }
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('Banner variant list...', finalvariantarray, res);
                    });
                } else {
                    let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ _id: { $in: bannerData.variantid }, status: true, internationalView: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey }).select('usd_price perpcs_usd_price perpcs_usd_grossamount usd_gross_amount discount_usd_per').lean();
                    let finalvariantarray = [];
                    async.forEachSeries(variantData, (variant, next_variant) => {
                        (async () => {
                            if (variant.productId.ismobileview === true) {
                                let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                                variant.customerreview = customerreview;
                                let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                    { $match: { variantid: new mongoose.Types.ObjectId(variant._id) } },
                                    { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                ]);
                                let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variant._id) }));
                                if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                    let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                                    variant.averageRating = averageRating;
                                } else {
                                    variant.averageRating = '0.0';
                                }
                                finalvariantarray.push(variant);
                            }
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('Banner variant list...', finalvariantarray, res);
                    });
                }
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            if (req.country && req.country == 'IN') {
                let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ _id: { $in: bannerData.variantid }, status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey }).select('inr_price perpcs_inr_price perpcs_inr_grossamount inr_gross_amount discount_inr_per').lean();
                let finalvariantarray = [];
                async.forEachSeries(variantData, (variant, next_variant) => {
                    (async () => {
                        if (variant.productId.ismobileview === true) {
                            let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                                variant.customerreview = customerreview;
                            let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                { $match: { variantid: new mongoose.Types.ObjectId(variant._id) } },
                                { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                            ]);
                            let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variant._id) }));
                            if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                                variant.averageRating = averageRating;
                            } else {
                                variant.averageRating = '0.0';
                            }
                            finalvariantarray.push(variant);
                        }
                        next_variant();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Banner variant list...', finalvariantarray, res);
                });
            } else {
                let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ _id: { $in: bannerData.variantid }, status: true, internationalView: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey }).select('usd_price perpcs_usd_price perpcs_usd_grossamount usd_gross_amount discount_usd_per').lean();
                let finalvariantarray = [];
                async.forEachSeries(variantData, (variant, next_variant) => {
                    (async () => {
                        if (variant.productId.ismobileview === true) {
                            let customerreview = await primary.model(constants.MODELS.review, reviewModel).countDocuments({variantid : new mongoose.Types.ObjectId(variant._id)});
                                variant.customerreview = customerreview;
                            let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                { $match: { variantid: new mongoose.Types.ObjectId(variant._id) } },
                                { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                            ]);
                            let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variant._id) }));
                            if (totalReview && totalReview.length > 0 && totalDocs > 0) {
                                let averageRating = parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1);
                                variant.averageRating = averageRating;
                            } else {
                                variant.averageRating = '0.0';
                            }
                            finalvariantarray.push(variant);
                        }
                        next_variant();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Banner variant list...', finalvariantarray, res);
                });
            }
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid banner id...!' }, res);
    }
}