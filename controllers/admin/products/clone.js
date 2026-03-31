const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const helper = require('../../../utilities/helper');
const adminModel = require('../../../models/admins.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const async = require('async');
exports.cloneProduct = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { productid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (productid && productid != null && productid.trim() != '' && mongoose.Types.ObjectId.isValid(productid)) {
                let productData = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
                if (productData && productData != null) {
                    let productobj = {
                        en_product_name: 'Copy' + productData.en_product_name,
                        gu_product_name: 'Copy' + productData.gu_product_name,
                        hi_product_name: 'Copy' + productData.hi_product_name,
                        mr_product_name: 'Copy' + productData.mr_product_name,
                        en_description: productData.en_description,
                        gu_description: productData.gu_description,
                        hi_description: productData.hi_description,
                        mr_description: productData.mr_description,
                        bannerImage: productData.bannerImage,
                        mobile_banner: productData.mobile_banner,
                        otherpath: productData.otherpath,
                        mobile_otherpath: productData.mobile_otherpath,
                        ingredients: productData.ingredients,
                        howtouse: productData.howtouse,
                        combo_quantity: productData.combo_quantity,
                        status: false,
                        iswebview: productData.iswebview,
                        ismobileview: productData.ismobileview,
                        iscombo: productData.iscombo,
                        cod: productData.cod,
                        is_free: productData.is_free,
                        is_cancellation: productData.is_cancellation,
                        is_refund: productData.is_refund,
                        isinternationalView: productData.isinternationalView,
                        createdBy: new mongoose.Types.ObjectId(req.token.adminId),
                        updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
                        createdAtTimestamp: Date.now(),
                        updatedAtTimestamp: Date.now()
                    };
                    let newProduct = await primary.model(constants.MODELS.product, productModel).create(productobj);
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(productid) }).lean();
                    async.forEachSeries(variantData, (variant, next_variant) => {
                        (async () => {
                            let makeId = helper.makeid(8);
                            let variantObj = {
                                productId: new mongoose.Types.ObjectId(newProduct._id),
                                sizeId: variant.sizeId,
                                SKUID: makeId.trim(),
                                stock: variant.stock,
                                inr_price: variant.inr_price,
                                usd_price: variant.usd_price,
                                perpcs_inr_price: variant.perpcs_inr_price,
                                perpcs_usd_price: variant.perpcs_usd_price,
                                perpcs_inr_grossamount: variant.perpcs_inr_grossamount,
                                perpcs_usd_grossamount: variant.perpcs_usd_grossamount,
                                inr_gross_amount: variant.inr_gross_amount,
                                usd_gross_amount: variant.usd_gross_amount,
                                discount_type: variant.discount_type,
                                discount_inr_per: variant.discount_inr_per,
                                discount_usd_per: variant.discount_usd_per,
                                discount_inr_amount: variant.discount_inr_amount,
                                discount_usd_amount: variant.discount_usd_amount,
                                dimension_unit: variant.dimension_unit,
                                productlength: variant.productlength,
                                width: variant.width,
                                height: variant.height,
                                weight_unit: variant.weight_unit,
                                weight: variant.weight,
                                search_tag : 'Copy' + variant.search_tag,
                                seo_title : 'Copy' + variant.seo_title,
                                seo_description : 'Copy' + variant.seo_description,
                                status: false,
                                internationalView : variant.internationalView,
                                createdBy: new mongoose.Types.ObjectId(req.token.adminId),
                                updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
                                createdAtTimestamp: Date.now(),
                                updatedAtTimestamp: Date.now()
                            };
                            await primary.model(constants.MODELS.variant, variantModel).create(variantObj);
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        return responseManager.onSuccess('Product added successfully...', 1, res);
                    });
                } else {
                    return responseManager.badrequest({ message: 'Invalid product id...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid product id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}