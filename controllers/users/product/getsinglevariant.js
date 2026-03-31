const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
exports.getsinglevariant = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { language } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let selectkey = 'en_product_name bannerImage mobile_banner';
    if (language && language.trim() != '' && language === 'gujarati') {
        selectkey = 'gu_product_name bannerImage mobile_banner';
    } else if (language && language.trim() != '' && language === 'hindi') {
        selectkey = 'hi_product_name bannerImage mobile_banner';
    } else if (language && language.trim() != '' && language === 'marathi') {
        selectkey = 'mr_product_name bannerImage mobile_banner';
    }
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (userData.base_currency && userData.base_currency === 'INR') {
                let productid = await primary.model(constants.MODELS.product, productModel).findOne({ iscombo: false, status: true }).lean();
                let variantid = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: new mongoose.Types.ObjectId(productid._id), status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey }).select('_id search_tag inr_gross_amount seo_title seo_description').lean();
                if (variantid && variantid != null) {
                    return responseManager.onSuccess('Varint details...', variantid, res);
                } else {
                    return responseManager.onSuccess('Varint not found...', {}, res);
                }
            } else {
                let productid = await primary.model(constants.MODELS.product, productModel).findOne({ iscombo: false, status: true }).lean();
                let variantid = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: new mongoose.Types.ObjectId(productid._id), status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey }).select('_id search_tag usd_gross_amount seo_title seo_description').lean();
                if (variantid && variantid != null) {
                    return responseManager.onSuccess('Varint details...', variantid, res);
                } else {
                    return responseManager.onSuccess('Varint not found...', {}, res);
                }
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        if (req.country && req.country == 'IN') {
            let productid = await primary.model(constants.MODELS.product, productModel).findOne({ iscombo: false, status: true }).lean();
            let variantid = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: new mongoose.Types.ObjectId(productid._id), status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey }).select('_id search_tag inr_gross_amount seo_title seo_description').lean();
            if (variantid && variantid != null) {
                return responseManager.onSuccess('Varint details...', variantid, res);
            } else {
                return responseManager.onSuccess('Varint not found...', {}, res);
            }
        } else {
            let productid = await primary.model(constants.MODELS.product, productModel).findOne({ iscombo: false, status: true }).lean();
            let variantid = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: new mongoose.Types.ObjectId(productid._id), status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey }).select('_id search_tag usd_gross_amount seo_title seo_description').lean();
            if (variantid && variantid != null) {
                return responseManager.onSuccess('Varint details...', variantid, res);
            } else {
                return responseManager.onSuccess('Varint not found...', {}, res);
            }
        }
    }
}