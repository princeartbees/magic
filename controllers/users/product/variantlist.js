const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const sizeModel = require('../../../models/sizes.model');
const async = require('async');
exports.getvariantdata = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { page, limit, variants, language } = req.body;
    let selectkey = 'en_product_name bannerImage mobile_banner iscombo combo_quantity is_free';
    if(language && language.trim() != '' && language === 'gujarati'){
        selectkey = 'gu_product_name bannerImage mobile_banner iscombo combo_quantity is_free';
    }else if(language && language.trim() != '' && language === 'hindi'){
        selectkey = 'hi_product_name bannerImage mobile_banner iscombo combo_quantity is_free';
    }else if(language && language.trim() != '' && language === 'marathi'){
        selectkey = 'mr_product_name bannerImage mobile_banner iscombo combo_quantity is_free';
    }
    let variantids = [];
    if (variants && Array.isArray(variants) && variants.length > 0) {
        variants.forEach((obj) => {
            variantids.push(obj._id.toString());
        });
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        if (req.country && req.country == 'IN') {
            primary.model(constants.MODELS.variant, variantModel).paginate({
                _id: { $in: variantids },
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
            }).then((variantData) => {
                async.forEachSeries(variantData.docs, (item, next_item) => {
                    (async () => {
                        let allSizeData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(item.productId._id), status: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                        item.sizeDetails = allSizeData;
                        next_item();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Variant list...', variantData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            primary.model(constants.MODELS.variant, variantModel).paginate({
                _id: { $in: variantids },
                internationalView: true,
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
            }).then((variantData) => {
                async.forEachSeries(variantData.docs, (item, next_item) => {
                    (async () => {
                        let allSizeData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(item.productId._id), status: true, internationalView: true, }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                        item.sizeDetails = allSizeData;
                        next_item();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Variant list...', variantData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid variant...!' }, res);
    }
}