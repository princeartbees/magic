const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const helper = require('../../../utilities/helper');
const adminModel = require('../../../models/admins.model');
const sizeModel = require('../../../models/sizes.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const firebaseHelper = require('../../../config/firebaseadmin');
const usersModel = require('../../../models/users.model');
const notificationModel = require('../../../models/notifications.model');
const async = require('async');
const mongoose = require('mongoose');
function capitalizeFirstLetters(inputString) {
    const words = inputString.split(' ');
    const capitalizedWords = words.map(word => word.charAt(0).toUpperCase());
    const resultString = capitalizedWords.join('');
    return resultString;
}
async function checkproductDetails(productDetails) {
    let sizeId = [];
    let promise = new Promise(function (resolve, reject) {
        let value = false;
        async.forEachSeries(productDetails, (productData, next_productData) => {
            (async () => {
                if (productData.size && productData.size.trim() != '' && mongoose.Types.ObjectId.isValid(productData.size)) {
                    if (sizeId.includes(productData.size)) {
                        value = false;
                        reject(new Error({ message: 'same size of variant not allow' }));
                    } else {
                        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
                        let sizeData = await primary.model(constants.MODELS.size, sizeModel).findById(productData.size).lean();
                        if (sizeData && sizeData != null && sizeData.status === true) {
                            sizeId.push(sizeData._id.toString());
                            if (!(isNaN(productData.stock)) && Number.isInteger(productData.stock) && productData.stock != null && productData.stock >= 0) {
                                if (productData.inr_price && !(isNaN(productData.inr_price)) && Number.isInteger(productData.inr_price) && productData.inr_price != null && productData.inr_price >= 0) {
                                    if (productData.discount_type === 'percentage' || productData.discount_type === 'amount' || productData.discount_type === '') {
                                        if (!(isNaN(productData.discount_inr)) && productData.discount_inr != null) {
                                            if ((productData.discount_type === 'percentage' && productData.discount_inr >= 0 && productData.discount_inr <= 100) || (productData.discount_type === 'amount' && productData.discount_inr >= 0 && productData.discount_inr <= productData.inr_price) || (productData.discount_type === '' && productData.discount_inr == 0)) {
                                                value = true;
                                                next_productData();
                                            } else {
                                                value = false;
                                                reject(new Error({ message: 'Invalid discount' }));
                                            }
                                        } else {
                                            value = false;
                                            reject(new Error({ message: 'Invalid discount_type' }));
                                        }
                                    } else {
                                        value = false;
                                        reject(new Error({ message: 'Invalid discount_type' }));
                                    }
                                } else {
                                    value = false;
                                    reject(new Error({ message: 'Invalid price details' }));
                                }
                            } else {
                                value = false;
                                reject(new Error({ message: 'Invalid stock details' }));
                            }
                        } else {
                            value = false;
                            reject(new Error({ message: 'Invalid size details' }));
                        }
                    }
                } else {
                    value = false;
                    reject(new Error({ message: 'Invalid product details' }));
                }
            })().catch((error) => {
                return responseManager.onError(error, res);
            });
        }, () => {
            if (value === true) {
                let data = { valid: value }
                resolve({ message: 'valid productDetails...', data });
            } else {
                reject(new Error({ message: 'Invalid product details' }));
            }
        });
    });
    return promise;
}
exports.saveCtrl = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { productid, en_name, gu_name, hi_name, mr_name, en_description, hi_description, gu_description, mr_description, bannerImage, otherpath, mobile_banner, mobile_otherpath, productDetails, ingredients, howtouse, combo_quantity, iswebview, ismobileview, iscombo, cod, is_free, is_cancellation, is_refund, isinternationalView } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (en_name && en_name.trim() != '' && en_name != null) {
                if (gu_name && gu_name.trim() != '' && gu_name != null) {
                    if (hi_name && hi_name.trim() != '' && hi_name != null) {
                        if (mr_name && mr_name.trim() != '' && mr_name != null) {
                            if (en_description && en_description.trim() != '') {
                                if (hi_description && hi_description.trim() != '') {
                                    if (gu_description && gu_description.trim() != '') {
                                        if (mr_description && mr_description.trim() != '') {
                                            if (bannerImage && bannerImage.trim() != '' && bannerImage != null) {
                                                if (mobile_banner && mobile_banner.trim() != '' && mobile_banner != null) {
                                                    if (mobile_otherpath && mobile_otherpath != null && Array.isArray(mobile_otherpath) && mobile_otherpath.length > 0) {
                                                        if (otherpath && otherpath != null && Array.isArray(otherpath) && otherpath.length > 0) {
                                                            if (iswebview == true || iswebview == false) {
                                                                if (ismobileview == true || ismobileview == false) {
                                                                    if (iscombo == true || iscombo == false) {
                                                                        if (cod == true || cod == false) {
                                                                            if (!(isNaN(combo_quantity)) && Number.isInteger(combo_quantity)) {
                                                                                if (is_free == true || is_free == false) {
                                                                                    if (is_cancellation == true || is_cancellation == false) {
                                                                                        if (isinternationalView == true || isinternationalView == false) {
                                                                                            if (is_refund == true || is_refund == false) {
                                                                                                if (ingredients && ingredients != null && Array.isArray(ingredients) && ingredients.length > 0) {
                                                                                                    if (howtouse && Array.isArray(howtouse) && howtouse.length > 0) {
                                                                                                        if (productDetails && productDetails.length > 0) {
                                                                                                            checkproductDetails(productDetails).then((data) => {
                                                                                                                if (productid == '') {
                                                                                                                    (async () => {
                                                                                                                        let checkExist = await primary.model(constants.MODELS.product, productModel).findOne({ en_product_name: en_name }).lean();
                                                                                                                        if (checkExist && checkExist != null) {
                                                                                                                            return responseManager.badrequest({ message: 'Product already exist...!' }, res);
                                                                                                                        } else {
                                                                                                                            let obj = {
                                                                                                                                en_product_name: en_name,
                                                                                                                                gu_product_name: gu_name,
                                                                                                                                hi_product_name: hi_name,
                                                                                                                                mr_product_name: mr_name,
                                                                                                                                en_description: en_description,
                                                                                                                                gu_description: gu_description,
                                                                                                                                hi_description: hi_description,
                                                                                                                                mr_description: mr_description,
                                                                                                                                bannerImage: bannerImage,
                                                                                                                                otherpath: otherpath,
                                                                                                                                mobile_banner: mobile_banner,
                                                                                                                                mobile_otherpath: mobile_otherpath,
                                                                                                                                ingredients: ingredients,
                                                                                                                                howtouse: howtouse,
                                                                                                                                combo_quantity: combo_quantity,
                                                                                                                                iswebview: iswebview,
                                                                                                                                ismobileview: ismobileview,
                                                                                                                                iscombo: iscombo,
                                                                                                                                cod: cod,
                                                                                                                                is_free: is_free,
                                                                                                                                is_cancellation: is_cancellation,
                                                                                                                                is_refund: is_refund,
                                                                                                                                isinternationalView: isinternationalView,
                                                                                                                                createdBy: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                                                updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                                                createdAtTimestamp: Date.now(),
                                                                                                                                updatedAtTimestamp: Date.now()
                                                                                                                            };
                                                                                                                            let newProduct = await primary.model(constants.MODELS.product, productModel).create(obj);
                                                                                                                            async.forEachSeries(productDetails, (product, next_product) => {
                                                                                                                                (async () => {
                                                                                                                                    if(product.search_tag && product.search_tag.trim() != '' && product.search_tag != null && product.search_tag != undefined){
                                                                                                                                        if(product.seo_title && product.seo_title.trim() != '' && product.seo_title != null && product.seo_title != undefined){
                                                                                                                                            if(product.seo_description && product.seo_description.trim() != '' && product.seo_description != null && product.seo_description != undefined){
                                                                                                                                                let checksearchtagexist = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: product.search_tag }).lean();
                                                                                                                                                if (checksearchtagexist == null) {
                                                                                                                                                    let discount_inr_per = 0.0;
                                                                                                                                                    let discount_usd_per = 0.0;
                                                                                                                                                    let discount_inr_amount = 0.0;
                                                                                                                                                    let discount_usd_amount = 0.0;
                                                                                                                                                    let inr_grossAmount = 0.0;
                                                                                                                                                    let usd_grossAmount = 0.0;
                                                                                                                                                    if (product.discount_type === 'percentage') {
                                                                                                                                                        discount_inr_per = product.discount_inr;
                                                                                                                                                        discount_usd_per = product.discount_usd;
                                                                                                                                                        discount_inr_amount = parseFloat(parseFloat(parseFloat(parseFloat(product.inr_price) * parseFloat(discount_inr_per)) / 100).toFixed(2));
                                                                                                                                                        discount_usd_amount = parseFloat(parseFloat(parseFloat(parseFloat(product.usd_price) * parseFloat(discount_usd_per)) / 100).toFixed(2));
                                                                                                                                                        inr_grossAmount = parseFloat(parseFloat(parseFloat(product.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
                                                                                                                                                        usd_grossAmount = parseFloat(parseFloat(parseFloat(product.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
                                                                                                                                                    } else if (product.discount_type === 'amount') {
                                                                                                                                                        let discountinrPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(product.discount_inr).toFixed(2)) / parseFloat(parseFloat(product.inr_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                                                                                        let discountusdPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(product.discount_usd).toFixed(2)) / parseFloat(parseFloat(product.usd_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                                                                                        discount_inr_per = parseFloat(discountinrPer);
                                                                                                                                                        discount_usd_per = parseFloat(discountusdPer);
                                                                                                                                                        discount_inr_amount = parseFloat(parseFloat(product.discount_inr).toFixed(2));
                                                                                                                                                        discount_usd_amount = parseFloat(parseFloat(product.discount_usd).toFixed(2));
                                                                                                                                                        inr_grossAmount = parseFloat(parseFloat(parseFloat(product.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
                                                                                                                                                        usd_grossAmount = parseFloat(parseFloat(parseFloat(product.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
                                                                                                                                                    } else {
                                                                                                                                                        inr_grossAmount = parseFloat(parseFloat(product.inr_price).toFixed(2));
                                                                                                                                                        usd_grossAmount = parseFloat(parseFloat(product.usd_price).toFixed(2));
                                                                                                                                                    }
                                                                                                                                                    // let inr_sgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
                                                                                                                                                    // let inr_cgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
                                                                                                                                                    // let inr_totalGst = parseFloat(parseFloat(parseFloat(inr_sgst) + parseFloat(inr_cgst)).toFixed(2));
                                                                                                                                                    // let inr_price_withtax = parseFloat(parseFloat(parseFloat(inr_grossAmount) + parseFloat(inr_totalGst)).toFixed(2));
                                                                                                                                                    // let usd_sgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
                                                                                                                                                    // let usd_cgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
                                                                                                                                                    // let usd_totalGst = parseFloat(parseFloat(parseFloat(usd_sgst) + parseFloat(usd_cgst)).toFixed(2));
                                                                                                                                                    // let usd_price_withtax = parseFloat(parseFloat(parseFloat(usd_grossAmount) + parseFloat(usd_totalGst)).toFixed(2));
                                                                                                                                                    let makeId = helper.makeid(8);
                                                                                                                                                    let perpcs_inr_price = 0;
                                                                                                                                                    let perpcs_usd_price = 0;
                                                                                                                                                    let perpcs_inr_grossamount = 0;
                                                                                                                                                    let perpcs_usd_grossamount = 0;
                                                                                                                                                    if (combo_quantity > 0) {
                                                                                                                                                        perpcs_inr_price = Math.ceil(product.inr_price / combo_quantity);
                                                                                                                                                        perpcs_usd_price = Math.ceil(product.usd_price / combo_quantity);
                                                                                                                                                        perpcs_inr_grossamount = Math.ceil(inr_grossAmount / combo_quantity);
                                                                                                                                                        perpcs_usd_grossamount = Math.ceil(usd_grossAmount / combo_quantity);
                                                                                                                                                    } else {
                                                                                                                                                        perpcs_inr_price = Math.ceil(product.inr_price);
                                                                                                                                                        perpcs_usd_price = Math.ceil(product.usd_price);
                                                                                                                                                        perpcs_inr_grossamount = Math.ceil(inr_grossAmount);
                                                                                                                                                        perpcs_usd_grossamount = Math.ceil(usd_grossAmount);
                                                                                                                                                    }
                                                                                                                                                    // let SKUID = helper.makeSKUID(makeId, category);
                                                                                                                                                    let variantObj = {
                                                                                                                                                        productId: new mongoose.Types.ObjectId(newProduct._id),
                                                                                                                                                        sizeId: new mongoose.Types.ObjectId(product.size),
                                                                                                                                                        SKUID: makeId.trim(),
                                                                                                                                                        stock: parseInt(product.stock),
                                                                                                                                                        inr_price: parseFloat(product.inr_price),
                                                                                                                                                        usd_price: parseFloat(product.usd_price),
                                                                                                                                                        perpcs_inr_price: perpcs_inr_price,
                                                                                                                                                        perpcs_usd_price: perpcs_usd_price,
                                                                                                                                                        perpcs_inr_grossamount: perpcs_inr_grossamount,
                                                                                                                                                        perpcs_usd_grossamount: perpcs_usd_grossamount,
                                                                                                                                                        // inr_sgst: inr_sgst,
                                                                                                                                                        // usd_sgst: usd_sgst,
                                                                                                                                                        // inr_cgst: inr_cgst,
                                                                                                                                                        // usd_cgst: usd_cgst,
                                                                                                                                                        // total_inr_gst: inr_totalGst,
                                                                                                                                                        // total_usd_gst: usd_totalGst,
                                                                                                                                                        inr_gross_amount: inr_grossAmount,
                                                                                                                                                        usd_gross_amount: usd_grossAmount,
                                                                                                                                                        discount_type: (product.discount_type.trim() != '') ? product.discount_type : '',
                                                                                                                                                        discount_inr_per: discount_inr_per,
                                                                                                                                                        discount_usd_per: discount_usd_per,
                                                                                                                                                        discount_inr_amount: discount_inr_amount,
                                                                                                                                                        discount_usd_amount: discount_usd_amount,
                                                                                                                                                        dimension_unit: product.dimension_unit,
                                                                                                                                                        productlength: product.productlength,
                                                                                                                                                        width: product.width,
                                                                                                                                                        height: product.height,
                                                                                                                                                        weight_unit: product.weight_unit,
                                                                                                                                                        weight: product.weight,
                                                                                                                                                        search_tag: (product.search_tag && product.search_tag.trim() != '') ? product.search_tag : '',
                                                                                                                                                        seo_title : product.seo_title,
                                                                                                                                                        seo_description : product.seo_description,
                                                                                                                                                        // inr_price_withtax: inr_price_withtax,
                                                                                                                                                        // usd_price_withtax: usd_price_withtax,
                                                                                                                                                        status: product.status,
                                                                                                                                                        internationalView: isinternationalView,
                                                                                                                                                        createdBy: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                                                                        updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                                                                        createdAtTimestamp: Date.now(),
                                                                                                                                                        updatedAtTimestamp: Date.now()
                                                                                                                                                    };
                                                                                                                                                    // (async () => {
                                                                                                                                                    let newVariant = await primary.model(constants.MODELS.variant, variantModel).create(variantObj);
                                                                                                                                                    next_product();
                                                                                                                                                } else {
                                                                                                                                                    return responseManager.badrequest({ message: 'Product search tag already exist...!' }, res);
                                                                                                                                                }
                                                                                                                                            }else{
                                                                                                                                                return responseManager.badrequest({message : 'Invalid product seo description...!'}, res);
                                                                                                                                            }
                                                                                                                                        }else{
                                                                                                                                            return responseManager.badrequest({message : 'Invalid product seo title...!'}, res);
                                                                                                                                        }
                                                                                                                                    }else{
                                                                                                                                        return responseManager.badrequest({message : 'Invalid product search tag...!'}, res);
                                                                                                                                    }
                                                                                                                                })().catch((error) => {
                                                                                                                                    return responseManager.onError(error, res);
                                                                                                                                })
                                                                                                                            }, async () => {
                                                                                                                                let allusers = await primary.model(constants.MODELS.users, usersModel).find({ status: true, email_verified: true }).lean();
                                                                                                                                if (allusers && allusers.length > 0) {
                                                                                                                                    async.forEachSeries(allusers, (user, next_user) => {
                                                                                                                                        (async () => {
                                                                                                                                            if (user.fcm_token && user.fcm_token != '' && user.fcm_token != null && user.fcm_token != undefined) {
                                                                                                                                                let firebasepayload = {
                                                                                                                                                    token: user.fcm_token,
                                                                                                                                                    notification: {
                                                                                                                                                        title: 'New Amazing Product is now available lets buy it.',
                                                                                                                                                        body: 'Hey ! New Amazing Product is now available lets buy it.'
                                                                                                                                                    },
                                                                                                                                                    data: {
                                                                                                                                                        click_action: 'FLUTTER_NOTIFICATION_CLICK',
                                                                                                                                                        banner: obj.mobile_banner.toString(),
                                                                                                                                                        fromid: req.token.adminId.toString(),
                                                                                                                                                        toid: user._id.toString(),
                                                                                                                                                        fromusername: "Magics Hair Care Admin",
                                                                                                                                                        timestamp: Date.now().toString(),
                                                                                                                                                        productid: newProduct._id.toString(),
                                                                                                                                                        type: 'onnewproductadd'
                                                                                                                                                    }
                                                                                                                                                };
                                                                                                                                                firebaseHelper.sendNotification(user.fcm_token, firebasepayload);
                                                                                                                                                let notificationdata = {
                                                                                                                                                    from: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                                                                    to: new mongoose.Types.ObjectId(user._id),
                                                                                                                                                    title: 'New Amazing Product is now available lets buy it.',
                                                                                                                                                    body: 'Hey ! New Amazing Product is now available lets buy it.',
                                                                                                                                                    banner: obj.mobile_banner.toString(),
                                                                                                                                                    fromusername: "Magics Hair Care Admin",
                                                                                                                                                    timestamp: Date.now().toString(),
                                                                                                                                                    type: 'onnewproductadd',
                                                                                                                                                    productid: new mongoose.Types.ObjectId(newProduct._id)
                                                                                                                                                };
                                                                                                                                                await primary.model(constants.MODELS.notifications, notificationModel).create(notificationdata);
                                                                                                                                                next_user();
                                                                                                                                            } else {
                                                                                                                                                next_user();
                                                                                                                                            }
                                                                                                                                        })().catch((error) => { return responseManager.onError(error, res); });
                                                                                                                                    }, () => {
                                                                                                                                        return responseManager.onSuccess('Product add successfully...', 1, res);
                                                                                                                                    });
                                                                                                                                } else {
                                                                                                                                    return responseManager.onSuccess('Product add successfully...', 1, res);
                                                                                                                                }
                                                                                                                            });
                                                                                                                        }
                                                                                                                    })().catch((error) => {
                                                                                                                        return responseManager.onError(error, res);
                                                                                                                    });
                                                                                                                } else {
                                                                                                                    if (productid && productid.trim() != '' && productid != null && mongoose.Types.ObjectId.isValid(productid)) {
                                                                                                                        (async () => {
                                                                                                                            let productData = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
                                                                                                                            if (productData && productData != null) {
                                                                                                                                let productExist = await primary.model(constants.MODELS.product, productModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(productData._id) }, en_product_name: en_name }).lean();
                                                                                                                                if (productExist && productExist != null) {
                                                                                                                                    return responseManager.badrequest({ message: 'Product already exist...!' }, res);
                                                                                                                                } else {
                                                                                                                                    let updateobj = {
                                                                                                                                        en_product_name: en_name,
                                                                                                                                        gu_product_name: gu_name,
                                                                                                                                        hi_product_name: hi_name,
                                                                                                                                        mr_product_name: mr_name,
                                                                                                                                        en_description: en_description,
                                                                                                                                        gu_description: gu_description,
                                                                                                                                        hi_description: hi_description,
                                                                                                                                        mr_description: mr_description,
                                                                                                                                        bannerImage: bannerImage,
                                                                                                                                        otherpath: otherpath,
                                                                                                                                        mobile_banner: mobile_banner,
                                                                                                                                        mobile_otherpath: mobile_otherpath,
                                                                                                                                        ingredients: ingredients,
                                                                                                                                        howtouse: howtouse,
                                                                                                                                        combo_quantity: combo_quantity,
                                                                                                                                        iswebview: iswebview,
                                                                                                                                        ismobileview: ismobileview,
                                                                                                                                        iscombo: iscombo,
                                                                                                                                        cod: cod,
                                                                                                                                        is_free: is_free,
                                                                                                                                        is_cancellation: is_cancellation,
                                                                                                                                        is_refund: is_refund,
                                                                                                                                        isinternationalView: isinternationalView,
                                                                                                                                        updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                                                        updatedAtTimestamp: Date.now()
                                                                                                                                    };
                                                                                                                                    await primary.model(constants.MODELS.product, productModel).findByIdAndUpdate(productid, updateobj);
                                                                                                                                    let updatedProduct = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
                                                                                                                                    async.forEachSeries(productDetails, (productDetail, next_productDetail) => {
                                                                                                                                        let discount_inr_per = 0.0;
                                                                                                                                        let discount_usd_per = 0.0;
                                                                                                                                        let discount_inr_amount = 0.0;
                                                                                                                                        let discount_usd_amount = 0.0;
                                                                                                                                        let inr_grossAmount = 0.0;
                                                                                                                                        let usd_grossAmount = 0.0;
                                                                                                                                        if (productDetail.discount_type === 'percentage') {
                                                                                                                                            discount_inr_per = productDetail.discount_inr;
                                                                                                                                            discount_usd_per = productDetail.discount_usd;
                                                                                                                                            discount_inr_amount = parseFloat(parseFloat(parseFloat(parseFloat(productDetail.inr_price) * parseFloat(discount_inr_per)) / 100).toFixed(2));
                                                                                                                                            discount_usd_amount = parseFloat(parseFloat(parseFloat(parseFloat(productDetail.usd_price) * parseFloat(discount_usd_per)) / 100).toFixed(2));
                                                                                                                                            inr_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
                                                                                                                                            usd_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
                                                                                                                                        } else if (productDetail.discount_type === 'amount') {
                                                                                                                                            let discountinrPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(productDetail.discount_inr).toFixed(2)) / parseFloat(parseFloat(productDetail.inr_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                                                                            let discountusdPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(productDetail.discount_usd).toFixed(2)) / parseFloat(parseFloat(productDetail.usd_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                                                                            discount_inr_per = parseFloat(discountinrPer);
                                                                                                                                            discount_usd_per = parseFloat(discountusdPer);
                                                                                                                                            discount_inr_amount = parseFloat(parseFloat(productDetail.discount_inr).toFixed(2));
                                                                                                                                            discount_usd_amount = parseFloat(parseFloat(productDetail.discount_usd).toFixed(2));
                                                                                                                                            inr_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
                                                                                                                                            usd_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
                                                                                                                                        } else {
                                                                                                                                            inr_grossAmount = parseFloat(parseFloat(productDetail.inr_price).toFixed(2));
                                                                                                                                            usd_grossAmount = parseFloat(parseFloat(productDetail.usd_price).toFixed(2));
                                                                                                                                        }
                                                                                                                                        // let inr_sgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
                                                                                                                                        // let inr_cgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
                                                                                                                                        // let inr_totalGst = parseFloat(parseFloat(parseFloat(inr_sgst) + parseFloat(inr_cgst)).toFixed(2));
                                                                                                                                        // let inr_price_withtax = parseFloat(parseFloat(parseFloat(inr_grossAmount) + parseFloat(inr_totalGst)).toFixed(2));
                                                                                                                                        // let usd_sgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
                                                                                                                                        // let usd_cgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
                                                                                                                                        // let usd_totalGst = parseFloat(parseFloat(parseFloat(usd_sgst) + parseFloat(usd_cgst)).toFixed(2));
                                                                                                                                        // let usd_price_withtax = parseFloat(parseFloat(parseFloat(usd_grossAmount) + parseFloat(usd_totalGst)).toFixed(2));
                                                                                                                                        let perpcs_inr_price = 0;
                                                                                                                                        let perpcs_usd_price = 0;
                                                                                                                                        let perpcs_inr_grossamount = 0;
                                                                                                                                        let perpcs_usd_grossamount = 0;
                                                                                                                                        if (combo_quantity > 0) {
                                                                                                                                            perpcs_inr_price = Math.ceil(productDetail.inr_price / combo_quantity);
                                                                                                                                            perpcs_usd_price = Math.ceil(productDetail.usd_price / combo_quantity);
                                                                                                                                            perpcs_inr_grossamount = Math.ceil(inr_grossAmount / combo_quantity);
                                                                                                                                            perpcs_usd_grossamount = Math.ceil(usd_grossAmount / combo_quantity);
                                                                                                                                        } else {
                                                                                                                                            perpcs_inr_price = Math.ceil(productDetail.inr_price);
                                                                                                                                            perpcs_usd_price = Math.ceil(productDetail.usd_price);
                                                                                                                                            perpcs_inr_grossamount = Math.ceil(inr_grossAmount);
                                                                                                                                            perpcs_usd_grossamount = Math.ceil(usd_grossAmount);
                                                                                                                                        }
                                                                                                                                        if(productDetail.search_tag && productDetail.search_tag.trim() != '' && productDetail.search_tag != null && productDetail.search_tag != undefined){
                                                                                                                                            if(productDetail.seo_title && productDetail.seo_title.trim() != '' && productDetail.seo_title != null && productDetail.seo_title != undefined){
                                                                                                                                                if(productDetail.seo_description && productDetail.seo_description.trim() != '' && productDetail.seo_description != null && productDetail.seo_description != undefined){
                                                                                                                                                    if (productDetail.variantid && productDetail.variantid.trim() != '' && productDetail.variantid != null && mongoose.Types.ObjectId.isValid(productDetail.variantid)) {
                                                                                                                                                        (async () => {
                                                                                                                                                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(productDetail.variantid).lean();
                                                                                                                                                            if (variantData && variantData != null) {
                                                                                                                                                                let checksearchtagexist = await primary.model(constants.MODELS.variant, variantModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(variantData._id) }, search_tag: productDetail.search_tag }).lean();
                                                                                                                                                                if (checksearchtagexist == null) {
                                                                                                                                                                    let updatevariantObj = {
                                                                                                                                                                        productId: new mongoose.Types.ObjectId(updatedProduct._id),
                                                                                                                                                                        sizeId: new mongoose.Types.ObjectId(productDetail.size),
                                                                                                                                                                        stock: parseInt(productDetail.stock),
                                                                                                                                                                        inr_price: parseFloat(productDetail.inr_price),
                                                                                                                                                                        usd_price: parseFloat(productDetail.usd_price),
                                                                                                                                                                        perpcs_inr_price: perpcs_inr_price,
                                                                                                                                                                        perpcs_usd_price: perpcs_usd_price,
                                                                                                                                                                        perpcs_inr_grossamount: perpcs_inr_grossamount,
                                                                                                                                                                        perpcs_usd_grossamount: perpcs_usd_grossamount,
                                                                                                                                                                        // inr_sgst: inr_sgst,
                                                                                                                                                                        // usd_sgst: usd_sgst,
                                                                                                                                                                        // inr_cgst: inr_cgst,
                                                                                                                                                                        // usd_cgst: usd_cgst,
                                                                                                                                                                        // total_inr_gst: inr_totalGst,
                                                                                                                                                                        // total_usd_gst: usd_totalGst,
                                                                                                                                                                        discount_type: (productDetail.discount_type.trim() != '') ? productDetail.discount_type : '',
                                                                                                                                                                        discount_inr_per: discount_inr_per,
                                                                                                                                                                        discount_usd_per: discount_usd_per,
                                                                                                                                                                        discount_inr_amount: discount_inr_amount,
                                                                                                                                                                        discount_usd_amount: discount_usd_amount,
                                                                                                                                                                        inr_gross_amount: inr_grossAmount,
                                                                                                                                                                        usd_gross_amount: usd_grossAmount,
                                                                                                                                                                        dimension_unit: productDetail.dimension_unit,
                                                                                                                                                                        productlength: productDetail.productlength,
                                                                                                                                                                        width: productDetail.width,
                                                                                                                                                                        height: productDetail.height,
                                                                                                                                                                        weight_unit: productDetail.weight_unit,
                                                                                                                                                                        weight: productDetail.weight,
                                                                                                                                                                        search_tag: (productDetail.search_tag && productDetail.search_tag.trim() != '') ? productDetail.search_tag : '',
                                                                                                                                                                        seo_title : productDetail.seo_title,
                                                                                                                                                                        seo_description : productDetail.seo_description,
                                                                                                                                                                        // inr_price_withtax: inr_price_withtax,
                                                                                                                                                                        // usd_price_withtax: usd_price_withtax,
                                                                                                                                                                        status: productDetail.status,
                                                                                                                                                                        internationalView: isinternationalView,
                                                                                                                                                                        updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                                                                                        updatedAtTimestamp: Date.now()
                                                                                                                                                                    };
                                                                                                                                                                    let updateVariant = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantData._id, updatevariantObj);
                                                                                                                                                                } else {
                                                                                                                                                                    return responseManager.badrequest({ message: 'Product search tag already exist...!' }, res);
                                                                                                                                                                }
                                                                                                                                                            } else {
                                                                                                                                                                return responseManager.badrequest({ message: 'Invalid variant to update variant...!' }, res);
                                                                                                                                                            }
                                                                                                                                                        })().catch((error) => {
                                                                                                                                                            return responseManager.onError(error, res);
                                                                                                                                                        });
                                                                                                                                                    } else {
                                                                                                                                                        (async () => {
                                                                                                                                                            let checkExistsearchtag = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: productDetail.search_tag }).lean();
                                                                                                                                                            if (checkExistsearchtag == null) {
                                                                                                                                                                let makeId = helper.makeid(8);
                                                                                                                                                                // let SKUID = helper.makeSKUID(makeId, category);
                                                                                                                                                                let variantObj = {
                                                                                                                                                                    productId: new mongoose.Types.ObjectId(updatedProduct._id),
                                                                                                                                                                    sizeId: new mongoose.Types.ObjectId(productDetail.size),
                                                                                                                                                                    SKUID: makeId.trim(),
                                                                                                                                                                    stock: parseInt(productDetail.stock),
                                                                                                                                                                    inr_price: parseFloat(productDetail.inr_price),
                                                                                                                                                                    usd_price: parseFloat(productDetail.usd_price),
                                                                                                                                                                    perpcs_inr_price: perpcs_inr_price,
                                                                                                                                                                    perpcs_usd_price: perpcs_usd_price,
                                                                                                                                                                    perpcs_inr_grossamount: perpcs_inr_grossamount,
                                                                                                                                                                    perpcs_usd_grossamount: perpcs_usd_grossamount,
                                                                                                                                                                    // inr_sgst: inr_sgst,
                                                                                                                                                                    // usd_sgst: usd_sgst,
                                                                                                                                                                    // inr_cgst: inr_cgst,
                                                                                                                                                                    // usd_cgst: usd_cgst,
                                                                                                                                                                    // total_inr_gst: inr_totalGst,
                                                                                                                                                                    // total_usd_gst: usd_totalGst,
                                                                                                                                                                    discount_type: (productDetail.discount_type.trim() != '') ? productDetail.discount_type : '',
                                                                                                                                                                    discount_inr_per: discount_inr_per,
                                                                                                                                                                    discount_usd_per: discount_usd_per,
                                                                                                                                                                    discount_inr_amount: discount_inr_amount,
                                                                                                                                                                    discount_usd_amount: discount_usd_amount,
                                                                                                                                                                    inr_gross_amount: inr_grossAmount,
                                                                                                                                                                    usd_gross_amount: usd_grossAmount,
                                                                                                                                                                    // inr_price_withtax: inr_price_withtax,
                                                                                                                                                                    // usd_price_withtax: usd_price_withtax,
                                                                                                                                                                    dimension_unit: productDetail.dimension_unit,
                                                                                                                                                                    productlength: productDetail.productlength,
                                                                                                                                                                    width: productDetail.width,
                                                                                                                                                                    height: productDetail.height,
                                                                                                                                                                    weight_unit: productDetail.weight_unit,
                                                                                                                                                                    weight: productDetail.weight,
                                                                                                                                                                    search_tag: (productDetail.search_tag && productDetail.search_tag.trim() != '') ? productDetail.search_tag : '',
                                                                                                                                                                    seo_title : productDetail.seo_title,
                                                                                                                                                                    seo_description : productDetail.seo_description,
                                                                                                                                                                    status: productDetail.status,
                                                                                                                                                                    internationalView: isinternationalView,
                                                                                                                                                                    updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
                                                                                                                                                                    updatedAtTimestamp: Date.now()
                                                                                                                                                                };
                                                                                                                                                                // (async () => {
                                                                                                                                                                let newVariant = await primary.model(constants.MODELS.variant, variantModel).create(variantObj);
                                                                                                                                                            } else {
                                                                                                                                                                return responseManager.badrequest({ message: 'Product search tag already exist...!' }, res);
                                                                                                                                                            }
                                                                                                                                                        })().catch((error) => {
                                                                                                                                                            return responseManager.onError(error, res);
                                                                                                                                                        });
                                                                                                                                                    }
                                                                                                                                                }else{
                                                                                                                                                    return responseManager.badrequest({message : 'Invalid product seo description...!'}, res);
                                                                                                                                                }
                                                                                                                                            }else{
                                                                                                                                                return responseManager.badrequest({message : 'Invalid product seo title...!'}, res);
                                                                                                                                            }
                                                                                                                                        }else{
                                                                                                                                            return responseManager.badrequest({message : 'Invalid product search tag...!'}, res);
                                                                                                                                        }
                                                                                                                                        next_productDetail();
                                                                                                                                    }, () => {
                                                                                                                                        return responseManager.onSuccess('Product updated successfully...', 1, res);
                                                                                                                                    });
                                                                                                                                }
                                                                                                                            } else {
                                                                                                                                return responseManager.badrequest({ message: 'Invalid product to update product...!' }, res);
                                                                                                                            }
                                                                                                                        })().catch((error) => {
                                                                                                                            return responseManager.onError(error, res);
                                                                                                                        });
                                                                                                                    } else {
                                                                                                                        return responseManager.badrequest({ message: 'Invalid product to update product...!' }, res);
                                                                                                                    }
                                                                                                                }
                                                                                                            }).catch((error) => {
                                                                                                                return responseManager.badrequest({ message: 'Invalid product details...!' }, res);
                                                                                                            });
                                                                                                        } else {
                                                                                                            return responseManager.badrequest({ message: 'Please add minimum one variant...!' }, res);
                                                                                                        }
                                                                                                    } else {
                                                                                                        return responseManager.badrequest({ message: 'Invalid how to use...!' }, res);
                                                                                                    }
                                                                                                } else {
                                                                                                    return responseManager.badrequest({ message: 'Invalid ingredients...!' }, res);
                                                                                                }
                                                                                            } else {
                                                                                                return responseManager.badrequest({ message: 'Invalid refund status...!' }, res);
                                                                                            }
                                                                                        } else {
                                                                                            return responseManager.badrequest({ message: 'Invalid internationalView status...!' }, res);
                                                                                        }
                                                                                    } else {
                                                                                        return responseManager.badrequest({ message: 'Invalid cancellation status...!' }, res);
                                                                                    }
                                                                                } else {
                                                                                    return responseManager.badrequest({ message: 'Invalid free delivery status...!' }, res);
                                                                                }
                                                                            } else {
                                                                                return responseManager.badrequest({ message: 'Invalid combo quantity...!' }, res);
                                                                            }
                                                                        } else {
                                                                            return responseManager.badrequest({ message: 'Invalid cod status...!' }, res);
                                                                        }
                                                                    } else {
                                                                        return responseManager.badrequest({ message: 'Invalid combo status...!' }, res);
                                                                    }
                                                                } else {
                                                                    return responseManager.badrequest({ message: 'Invalid mobileview status...!' }, res);
                                                                }
                                                            } else {
                                                                return responseManager.badrequest({ message: 'Invalid webview status...!' }, res);
                                                            }
                                                        } else {
                                                            return responseManager.badrequest({ message: 'Invalid web other image...!' }, res);
                                                        }
                                                    } else {
                                                        return responseManager.badrequest({ message: 'Invalid mobile other image...!' }, res);
                                                    }
                                                } else {
                                                    return responseManager.badrequest({ message: 'Invalid mobile banner...!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Invalid web bannerImage...!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Invalid description in marathi...!' }, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Invalid description in gujarati...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Invalid description in hindi...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid description in english...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid product name in marathi...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid product name in hindi...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid product name in gujarati...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid product name in english...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
// exports.newsaveCtrl = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let { productid, en_name, gu_name, hi_name, mr_name, en_description, hi_description, gu_description, mr_description, productDetails, ingredients, howtouse, combo_quantity, iswebview, ismobileview, iscombo, cod, is_free, is_cancellation, is_refund, isinternationalView } = req.body;
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
//         if (adminData && adminData != null && adminData.status === true) {
//             if (en_name && en_name.trim() != '' && en_name != null) {
//                 if (gu_name && gu_name.trim() != '' && gu_name != null) {
//                     if (hi_name && hi_name.trim() != '' && hi_name != null) {
//                         if (mr_name && mr_name.trim() != '' && mr_name != null) {
//                             if (en_description && en_description.trim() != '') {
//                                 if (hi_description && hi_description.trim() != '') {
//                                     if (gu_description && gu_description.trim() != '') {
//                                         if (mr_description && mr_description.trim() != '') {
//                                                             if (iswebview == true || iswebview == false) {
//                                                                 if (ismobileview == true || ismobileview == false) {
//                                                                     if (iscombo == true || iscombo == false) {
//                                                                         if (cod == true || cod == false) {
//                                                                             if (!(isNaN(combo_quantity)) && Number.isInteger(combo_quantity)) {
//                                                                                 if (is_free == true || is_free == false) {
//                                                                                     if (is_cancellation == true || is_cancellation == false) {
//                                                                                         if (isinternationalView == true || isinternationalView == false) {
//                                                                                             if (is_refund == true || is_refund == false) {
//                                                                                                 if (ingredients && ingredients != null && Array.isArray(ingredients) && ingredients.length > 0) {
//                                                                                                     if (howtouse && Array.isArray(howtouse) && howtouse.length > 0) {
//                                                                                                         if (productDetails && productDetails.length > 0) {
//                                                                                                             checkproductDetails(productDetails).then((data) => {
//                                                                                                                 if (productid == '') {
//                                                                                                                     (async () => {
//                                                                                                                         let checkExist = await primary.model(constants.MODELS.product, productModel).findOne({ en_product_name: en_name }).lean();
//                                                                                                                         if (checkExist && checkExist != null) {
//                                                                                                                             return responseManager.badrequest({ message: 'Product already exist...!' }, res);
//                                                                                                                         } else {
//                                                                                                                             let xbannerImage = "";
//                                                                                                                             let xmobile_banner = "";
//                                                                                                                             let xotherpath = [];
//                                                                                                                             let xmobile_otherpath = [];
//                                                                                                                             async.forEachSeries(req.files, (file, next_file) => {
//                                                                                                                                 (async () => {
//                                                                                                                                     if (file.fieldname == 'bannerImage') {
//                                                                                                                                         if (allowedContentTypes.imagearray.includes(file.mimetype)) {
//                                                                                                                                             let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                             if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
//                                                                                                                                                 let result = await awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image');
//                                                                                                                                                 xbannerImage += result.data.Key;
//                                                                                                                                             } else {
//                                                                                                                                                 return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
//                                                                                                                                             }
//                                                                                                                                         } else {
//                                                                                                                                             return responseManager.badrequest({ message: 'Only image file allow...!' }, res);
//                                                                                                                                         }
//                                                                                                                                     }else if(file.fieldname == 'mobile_banner'){
//                                                                                                                                         if (allowedContentTypes.imagearray.includes(file.mimetype)) {
//                                                                                                                                             let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                             if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
//                                                                                                                                                 let result = await awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image');
//                                                                                                                                                 xmobile_banner += result.data.Key;
//                                                                                                                                             } else {
//                                                                                                                                                 return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
//                                                                                                                                             }
//                                                                                                                                         } else {
//                                                                                                                                             return responseManager.badrequest({ message: 'Only image file allow...!' }, res);
//                                                                                                                                         }
//                                                                                                                                     }else if(file.fieldname == 'otherpath'){
//                                                                                                                                         if(xotherpath && Array.isArray(xotherpath) && xotherpath.length <= 5){
//                                                                                                                                             if (allowedContentTypes.imagearray.includes(file.mimetype)) {
//                                                                                                                                                 let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                 if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE){
//                                                                                                                                                     if (sizeOfImageInMB <= 5) {
//                                                                                                                                                         awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
//                                                                                                                                                             let obj = {
//                                                                                                                                                                 path: result.data.Key,
//                                                                                                                                                                 type : 'image'
//                                                                                                                                                             };
//                                                                                                                                                             xotherpath.push(obj);
//                                                                                                                                                         }).catch((error) => {
//                                                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                                                         });
//                                                                                                                                                     } else {
//                                                                                                                                                         awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
//                                                                                                                                                             let obj = {
//                                                                                                                                                                 path: result.data.Key,
//                                                                                                                                                                 type : 'image'
//                                                                                                                                                             };
//                                                                                                                                                             xotherpath.push(obj);
//                                                                                                                                                         }).catch((error) => {
//                                                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                                                         });
//                                                                                                                                                     }
//                                                                                                                                                 }else{
//                                                                                                                                                     return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
//                                                                                                                                                 }
//                                                                                                                                             } else if(allowedContentTypes.videoarray.includes(file.mimetype)){
//                                                                                                                                                 let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                 if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO){
//                                                                                                                                                     if (sizeOfImageInMB <= 5) {
//                                                                                                                                                         awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'video').then((result) => {
//                                                                                                                                                             let obj = {
//                                                                                                                                                                 path: result.data.Key,
//                                                                                                                                                                 type : 'video'
//                                                                                                                                                             };
//                                                                                                                                                             xotherpath.push(obj);
//                                                                                                                                                         }).catch((error) => {
//                                                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                                                         });
//                                                                                                                                                     } else {
//                                                                                                                                                         awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'video').then((result) => {
//                                                                                                                                                             let obj = {
//                                                                                                                                                                 path: result.data.Key,
//                                                                                                                                                                 type : 'video'
//                                                                                                                                                             };
//                                                                                                                                                             xotherpath.push(obj);
//                                                                                                                                                         }).catch((error) => {
//                                                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                                                         });
//                                                                                                                                                     }
//                                                                                                                                                 }else{
//                                                                                                                                                     return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_VIDEO+'MB, please try again...!' }, res);
//                                                                                                                                                 }
//                                                                                                                                             }else{
//                                                                                                                                                 return responseManager.badrequest({message : 'Only image or video file allow...!'}, res);
//                                                                                                                                             }
//                                                                                                                                         }else{
//                                                                                                                                             return responseManager.badrequest({message : 'You can not upload more then 5 image...!'}, res);
//                                                                                                                                         }
//                                                                                                                                     }else if(file.fieldname == 'mobile_otherpath'){
//                                                                                                                                         if(xmobile_otherpath && Array.isArray(xmobile_otherpath) && xmobile_otherpath.length <= 5){
//                                                                                                                                             if (allowedContentTypes.imagearray.includes(file.mimetype)) {
//                                                                                                                                                 let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                 if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE){
//                                                                                                                                                     if (sizeOfImageInMB <= 5) {
//                                                                                                                                                         awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
//                                                                                                                                                             let obj = {
//                                                                                                                                                                 path: result.data.Key,
//                                                                                                                                                                 type : 'image'
//                                                                                                                                                             };
//                                                                                                                                                             xmobile_otherpath.push(obj);
//                                                                                                                                                         }).catch((error) => {
//                                                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                                                         });
//                                                                                                                                                     } else {
//                                                                                                                                                         awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
//                                                                                                                                                             let obj = {
//                                                                                                                                                                 path: result.data.Key,
//                                                                                                                                                                 type : 'image'
//                                                                                                                                                             };
//                                                                                                                                                             xmobile_otherpath.push(obj);
//                                                                                                                                                         }).catch((error) => {
//                                                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                                                         });
//                                                                                                                                                     }
//                                                                                                                                                 }else{
//                                                                                                                                                     return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
//                                                                                                                                                 }
//                                                                                                                                             } else if(allowedContentTypes.videoarray.includes(file.mimetype)){
//                                                                                                                                                 let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                 if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO){
//                                                                                                                                                     if (sizeOfImageInMB <= 5) {
//                                                                                                                                                         awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'video').then((result) => {
//                                                                                                                                                             let obj = {
//                                                                                                                                                                 path: result.data.Key,
//                                                                                                                                                                 type : 'video'
//                                                                                                                                                             };
//                                                                                                                                                             xmobile_otherpath.push(obj);
//                                                                                                                                                         }).catch((error) => {
//                                                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                                                         });
//                                                                                                                                                     } else {
//                                                                                                                                                         awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'video').then((result) => {
//                                                                                                                                                             let obj = {
//                                                                                                                                                                 path: result.data.Key,
//                                                                                                                                                                 type : 'video'
//                                                                                                                                                             };
//                                                                                                                                                             xmobile_otherpath.push(obj);
//                                                                                                                                                         }).catch((error) => {
//                                                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                                                         });
//                                                                                                                                                     }
//                                                                                                                                                 }else{
//                                                                                                                                                     return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_VIDEO+'MB, please try again...!' }, res);
//                                                                                                                                                 }
//                                                                                                                                             }else{
//                                                                                                                                                 return responseManager.badrequest({message : 'Only image or video file allow...!'}, res);
//                                                                                                                                             }
//                                                                                                                                         }else{
//                                                                                                                                             return responseManager.badrequest({message : 'You can not upload more then 5 image...!'}, res);
//                                                                                                                                         }
//                                                                                                                                     }
//                                                                                                                                     next_file();
//                                                                                                                                 })().catch((error) => {
//                                                                                                                                     return responseManager.onError(error, res);
//                                                                                                                                 });
//                                                                                                                             }, async () => {
//                                                                                                                                 let obj = {
//                                                                                                                                     en_product_name: en_name,
//                                                                                                                                     gu_product_name: gu_name,
//                                                                                                                                     hi_product_name: hi_name,
//                                                                                                                                     mr_product_name: mr_name,
//                                                                                                                                     en_description: en_description,
//                                                                                                                                     gu_description: gu_description,
//                                                                                                                                     hi_description: hi_description,
//                                                                                                                                     mr_description: mr_description,
//                                                                                                                                     bannerImage: xbannerImage,
//                                                                                                                                     otherpath: xotherpath,
//                                                                                                                                     mobile_banner: xmobile_banner,
//                                                                                                                                     mobile_otherpath: xmobile_otherpath,
//                                                                                                                                     ingredients: ingredients,
//                                                                                                                                     howtouse: howtouse,
//                                                                                                                                     combo_quantity: combo_quantity,
//                                                                                                                                     iswebview: iswebview,
//                                                                                                                                     ismobileview: ismobileview,
//                                                                                                                                     iscombo: iscombo,
//                                                                                                                                     cod: cod,
//                                                                                                                                     is_free: is_free,
//                                                                                                                                     is_cancellation: is_cancellation,
//                                                                                                                                     is_refund: is_refund,
//                                                                                                                                     isinternationalView: isinternationalView,
//                                                                                                                                     createdBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                     updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                     createdAtTimestamp: Date.now(),
//                                                                                                                                     updatedAtTimestamp: Date.now()
//                                                                                                                                 };
//                                                                                                                                 let newProduct = await primary.model(constants.MODELS.product, productModel).create(obj);
//                                                                                                                                 async.forEachSeries(productDetails, (product, next_product) => {
//                                                                                                                                     (async () => {
//                                                                                                                                         if(product.search_tag && product.search_tag.trim() != '' && product.search_tag != null && product.search_tag != undefined){
//                                                                                                                                             if(product.seo_title && product.seo_title.trim() != '' && product.seo_title != null && product.seo_title != undefined){
//                                                                                                                                                 if(product.seo_description && product.seo_description.trim() != '' && product.seo_description != null && product.seo_description != undefined){
//                                                                                                                                                     let checksearchtagexist = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: product.search_tag }).lean();
//                                                                                                                                                     if (checksearchtagexist == null) {
//                                                                                                                                                         let discount_inr_per = 0.0;
//                                                                                                                                                         let discount_usd_per = 0.0;
//                                                                                                                                                         let discount_inr_amount = 0.0;
//                                                                                                                                                         let discount_usd_amount = 0.0;
//                                                                                                                                                         let inr_grossAmount = 0.0;
//                                                                                                                                                         let usd_grossAmount = 0.0;
//                                                                                                                                                         if (product.discount_type === 'percentage') {
//                                                                                                                                                             discount_inr_per = product.discount_inr;
//                                                                                                                                                             discount_usd_per = product.discount_usd;
//                                                                                                                                                             discount_inr_amount = parseFloat(parseFloat(parseFloat(parseFloat(product.inr_price) * parseFloat(discount_inr_per)) / 100).toFixed(2));
//                                                                                                                                                             discount_usd_amount = parseFloat(parseFloat(parseFloat(parseFloat(product.usd_price) * parseFloat(discount_usd_per)) / 100).toFixed(2));
//                                                                                                                                                             inr_grossAmount = parseFloat(parseFloat(parseFloat(product.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
//                                                                                                                                                             usd_grossAmount = parseFloat(parseFloat(parseFloat(product.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
//                                                                                                                                                         } else if (product.discount_type === 'amount') {
//                                                                                                                                                             let discountinrPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(product.discount_inr).toFixed(2)) / parseFloat(parseFloat(product.inr_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
//                                                                                                                                                             let discountusdPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(product.discount_usd).toFixed(2)) / parseFloat(parseFloat(product.usd_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
//                                                                                                                                                             discount_inr_per = parseFloat(discountinrPer);
//                                                                                                                                                             discount_usd_per = parseFloat(discountusdPer);
//                                                                                                                                                             discount_inr_amount = parseFloat(parseFloat(product.discount_inr).toFixed(2));
//                                                                                                                                                             discount_usd_amount = parseFloat(parseFloat(product.discount_usd).toFixed(2));
//                                                                                                                                                             inr_grossAmount = parseFloat(parseFloat(parseFloat(product.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
//                                                                                                                                                             usd_grossAmount = parseFloat(parseFloat(parseFloat(product.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
//                                                                                                                                                         } else {
//                                                                                                                                                             inr_grossAmount = parseFloat(parseFloat(product.inr_price).toFixed(2));
//                                                                                                                                                             usd_grossAmount = parseFloat(parseFloat(product.usd_price).toFixed(2));
//                                                                                                                                                         }
//                                                                                                                                                         // let inr_sgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                                         // let inr_cgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                                         // let inr_totalGst = parseFloat(parseFloat(parseFloat(inr_sgst) + parseFloat(inr_cgst)).toFixed(2));
//                                                                                                                                                         // let inr_price_withtax = parseFloat(parseFloat(parseFloat(inr_grossAmount) + parseFloat(inr_totalGst)).toFixed(2));
//                                                                                                                                                         // let usd_sgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                                         // let usd_cgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                                         // let usd_totalGst = parseFloat(parseFloat(parseFloat(usd_sgst) + parseFloat(usd_cgst)).toFixed(2));
//                                                                                                                                                         // let usd_price_withtax = parseFloat(parseFloat(parseFloat(usd_grossAmount) + parseFloat(usd_totalGst)).toFixed(2));
//                                                                                                                                                         let makeId = helper.makeid(8);
//                                                                                                                                                         let perpcs_inr_price = 0;
//                                                                                                                                                         let perpcs_usd_price = 0;
//                                                                                                                                                         let perpcs_inr_grossamount = 0;
//                                                                                                                                                         let perpcs_usd_grossamount = 0;
//                                                                                                                                                         if (combo_quantity > 0) {
//                                                                                                                                                             perpcs_inr_price = Math.ceil(product.inr_price / combo_quantity);
//                                                                                                                                                             perpcs_usd_price = Math.ceil(product.usd_price / combo_quantity);
//                                                                                                                                                             perpcs_inr_grossamount = Math.ceil(inr_grossAmount / combo_quantity);
//                                                                                                                                                             perpcs_usd_grossamount = Math.ceil(usd_grossAmount / combo_quantity);
//                                                                                                                                                         } else {
//                                                                                                                                                             perpcs_inr_price = Math.ceil(product.inr_price);
//                                                                                                                                                             perpcs_usd_price = Math.ceil(product.usd_price);
//                                                                                                                                                             perpcs_inr_grossamount = Math.ceil(inr_grossAmount);
//                                                                                                                                                             perpcs_usd_grossamount = Math.ceil(usd_grossAmount);
//                                                                                                                                                         }
//                                                                                                                                                         // let SKUID = helper.makeSKUID(makeId, category);
//                                                                                                                                                         let variantObj = {
//                                                                                                                                                             productId: new mongoose.Types.ObjectId(newProduct._id),
//                                                                                                                                                             sizeId: new mongoose.Types.ObjectId(product.size),
//                                                                                                                                                             SKUID: makeId.trim(),
//                                                                                                                                                             stock: parseInt(product.stock),
//                                                                                                                                                             inr_price: parseFloat(product.inr_price),
//                                                                                                                                                             usd_price: parseFloat(product.usd_price),
//                                                                                                                                                             perpcs_inr_price: perpcs_inr_price,
//                                                                                                                                                             perpcs_usd_price: perpcs_usd_price,
//                                                                                                                                                             perpcs_inr_grossamount: perpcs_inr_grossamount,
//                                                                                                                                                             perpcs_usd_grossamount: perpcs_usd_grossamount,
//                                                                                                                                                             // inr_sgst: inr_sgst,
//                                                                                                                                                             // usd_sgst: usd_sgst,
//                                                                                                                                                             // inr_cgst: inr_cgst,
//                                                                                                                                                             // usd_cgst: usd_cgst,
//                                                                                                                                                             // total_inr_gst: inr_totalGst,
//                                                                                                                                                             // total_usd_gst: usd_totalGst,
//                                                                                                                                                             inr_gross_amount: inr_grossAmount,
//                                                                                                                                                             usd_gross_amount: usd_grossAmount,
//                                                                                                                                                             discount_type: (product.discount_type.trim() != '') ? product.discount_type : '',
//                                                                                                                                                             discount_inr_per: discount_inr_per,
//                                                                                                                                                             discount_usd_per: discount_usd_per,
//                                                                                                                                                             discount_inr_amount: discount_inr_amount,
//                                                                                                                                                             discount_usd_amount: discount_usd_amount,
//                                                                                                                                                             dimension_unit: product.dimension_unit,
//                                                                                                                                                             productlength: product.productlength,
//                                                                                                                                                             width: product.width,
//                                                                                                                                                             height: product.height,
//                                                                                                                                                             weight_unit: product.weight_unit,
//                                                                                                                                                             weight: product.weight,
//                                                                                                                                                             search_tag: (product.search_tag && product.search_tag.trim() != '') ? product.search_tag : '',
//                                                                                                                                                             seo_title : product.seo_title,
//                                                                                                                                                             seo_description : product.seo_description,
//                                                                                                                                                             // inr_price_withtax: inr_price_withtax,
//                                                                                                                                                             // usd_price_withtax: usd_price_withtax,
//                                                                                                                                                             status: product.status,
//                                                                                                                                                             internationalView: isinternationalView,
//                                                                                                                                                             createdBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                                             updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                                             createdAtTimestamp: Date.now(),
//                                                                                                                                                             updatedAtTimestamp: Date.now()
//                                                                                                                                                         };
//                                                                                                                                                         // (async () => {
//                                                                                                                                                         let newVariant = await primary.model(constants.MODELS.variant, variantModel).create(variantObj);
//                                                                                                                                                         next_product();
//                                                                                                                                                     } else {
//                                                                                                                                                         return responseManager.badrequest({ message: 'Product search tag already exist...!' }, res);
//                                                                                                                                                     }
//                                                                                                                                                 }else{
//                                                                                                                                                     return responseManager.badrequest({message : 'Invalid product seo description...!'}, res);
//                                                                                                                                                 }
//                                                                                                                                             }else{
//                                                                                                                                                 return responseManager.badrequest({message : 'Invalid product seo title...!'}, res);
//                                                                                                                                             }
//                                                                                                                                         }else{
//                                                                                                                                             return responseManager.badrequest({message : 'Invalid product search tag...!'}, res);
//                                                                                                                                         }
//                                                                                                                                     })().catch((error) => {
//                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                     })
//                                                                                                                                 }, async () => {
//                                                                                                                                     let allusers = await primary.model(constants.MODELS.users, usersModel).find({ status: true, email_verified: true }).lean();
//                                                                                                                                     if (allusers && allusers.length > 0) {
//                                                                                                                                         async.forEachSeries(allusers, (user, next_user) => {
//                                                                                                                                             (async () => {
//                                                                                                                                                 if (user.fcm_token && user.fcm_token != '' && user.fcm_token != null && user.fcm_token != undefined) {
//                                                                                                                                                     let firebasepayload = {
//                                                                                                                                                         notification: {
//                                                                                                                                                             title: 'New Amazing Product is now available lets buy it.',
//                                                                                                                                                             body: 'Hey ! New Amazing Product is now available lets buy it.'
//                                                                                                                                                         },
//                                                                                                                                                         data: {
//                                                                                                                                                             click_action: 'FLUTTER_NOTIFICATION_CLICK',
//                                                                                                                                                             banner: obj.mobile_banner.toString(),
//                                                                                                                                                             fromid: req.token.adminId.toString(),
//                                                                                                                                                             toid: user._id.toString(),
//                                                                                                                                                             fromusername: "Magics Hair Care Admin",
//                                                                                                                                                             timestamp: Date.now().toString(),
//                                                                                                                                                             productid: newProduct._id.toString(),
//                                                                                                                                                             type: 'onnewproductadd'
//                                                                                                                                                         }
//                                                                                                                                                     };
//                                                                                                                                                     firebaseHelper.sendNotification(user.fcm_token, firebasepayload);
//                                                                                                                                                     let notificationdata = {
//                                                                                                                                                         from: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                                         to: new mongoose.Types.ObjectId(user._id),
//                                                                                                                                                         title: 'New Amazing Product is now available lets buy it.',
//                                                                                                                                                         body: 'Hey ! New Amazing Product is now available lets buy it.',
//                                                                                                                                                         banner: obj.mobile_banner.toString(),
//                                                                                                                                                         fromusername: "Magics Hair Care Admin",
//                                                                                                                                                         timestamp: Date.now().toString(),
//                                                                                                                                                         type: 'onnewproductadd',
//                                                                                                                                                         productid: new mongoose.Types.ObjectId(newProduct._id)
//                                                                                                                                                     };
//                                                                                                                                                     await primary.model(constants.MODELS.notifications, notificationModel).create(notificationdata);
//                                                                                                                                                     next_user();
//                                                                                                                                                 } else {
//                                                                                                                                                     next_user();
//                                                                                                                                                 }
//                                                                                                                                             })().catch((error) => { return responseManager.onError(error, res); });
//                                                                                                                                         }, () => {
//                                                                                                                                             return responseManager.onSuccess('Product add successfully...', 1, res);
//                                                                                                                                         });
//                                                                                                                                     } else {
//                                                                                                                                         return responseManager.onSuccess('Product add successfully...', 1, res);
//                                                                                                                                     }
//                                                                                                                                 });
//                                                                                                                             });
//                                                                                                                         }
//                                                                                                                     })().catch((error) => {
//                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                     });
//                                                                                                                 } else {
//                                                                                                                     if (productid && productid.trim() != '' && productid != null && mongoose.Types.ObjectId.isValid(productid)) {
//                                                                                                                         (async () => {
//                                                                                                                             let productData = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
//                                                                                                                             if (productData && productData != null) {
//                                                                                                                                 let productExist = await primary.model(constants.MODELS.product, productModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(productData._id) }, en_product_name: en_name }).lean();
//                                                                                                                                 if (productExist && productExist != null) {
//                                                                                                                                     return responseManager.badrequest({ message: 'Product already exist...!' }, res);
//                                                                                                                                 } else {
//                                                                                                                                     if(req.files && Array.isArray(req.files) && req.files.length > 0){
//                                                                                                                                         let xbannerImage = productData.bannerImage;
//                                                                                                                                         let xmobile_banner = productData.mobile_banner;
//                                                                                                                                         let xotherpath = productData.otherpath;
//                                                                                                                                         let xmobile_otherpath = productData.mobile_otherpath;
//                                                                                                                                         async.forEachSeries(req.files, (file, next_file) => {
//                                                                                                                                             (async () => {
//                                                                                                                                                 if (file.fieldname == 'bannerImage') {
//                                                                                                                                                     if (allowedContentTypes.imagearray.includes(file.mimetype)) {
//                                                                                                                                                         let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                         if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
//                                                                                                                                                             let result = await awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image');
//                                                                                                                                                             xbannerImage = result.data.Key;
//                                                                                                                                                         } else {
//                                                                                                                                                             return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
//                                                                                                                                                         }
//                                                                                                                                                     } else {
//                                                                                                                                                         return responseManager.badrequest({ message: 'Only image file allow...!' }, res);
//                                                                                                                                                     }
//                                                                                                                                                 }else if(file.fieldname == 'mobile_banner'){
//                                                                                                                                                     if (allowedContentTypes.imagearray.includes(file.mimetype)) {
//                                                                                                                                                         let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                         if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
//                                                                                                                                                             let result = await awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image');
//                                                                                                                                                             xmobile_banner = result.data.Key;
//                                                                                                                                                         } else {
//                                                                                                                                                             return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
//                                                                                                                                                         }
//                                                                                                                                                     } else {
//                                                                                                                                                         return responseManager.badrequest({ message: 'Only image file allow...!' }, res);
//                                                                                                                                                     }
//                                                                                                                                                 }else if(file.fieldname == 'otherpath'){
//                                                                                                                                                     if(xotherpath && Array.isArray(xotherpath) && xotherpath.length <= 5){
//                                                                                                                                                         if (allowedContentTypes.imagearray.includes(file.mimetype)) {
//                                                                                                                                                             let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                             if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE){
//                                                                                                                                                                 if (sizeOfImageInMB <= 5) {
//                                                                                                                                                                     awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
//                                                                                                                                                                         let obj = {
//                                                                                                                                                                             path: result.data.Key,
//                                                                                                                                                                             type : 'image'
//                                                                                                                                                                         };
//                                                                                                                                                                         xotherpath.push(obj);
//                                                                                                                                                                     }).catch((error) => {
//                                                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                                                     });
//                                                                                                                                                                 } else {
//                                                                                                                                                                     awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
//                                                                                                                                                                         let obj = {
//                                                                                                                                                                             path: result.data.Key,
//                                                                                                                                                                             type : 'image'
//                                                                                                                                                                         };
//                                                                                                                                                                         xotherpath.push(obj);
//                                                                                                                                                                     }).catch((error) => {
//                                                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                                                     });
//                                                                                                                                                                 }
//                                                                                                                                                             }else{
//                                                                                                                                                                 return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
//                                                                                                                                                             }
//                                                                                                                                                         } else if(allowedContentTypes.videoarray.includes(file.mimetype)){
//                                                                                                                                                             let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                             if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO){
//                                                                                                                                                                 if (sizeOfImageInMB <= 5) {
//                                                                                                                                                                     awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'video').then((result) => {
//                                                                                                                                                                         let obj = {
//                                                                                                                                                                             path: result.data.Key,
//                                                                                                                                                                             type : 'video'
//                                                                                                                                                                         };
//                                                                                                                                                                         xotherpath.push(obj);
//                                                                                                                                                                     }).catch((error) => {
//                                                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                                                     });
//                                                                                                                                                                 } else {
//                                                                                                                                                                     awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'video').then((result) => {
//                                                                                                                                                                         let obj = {
//                                                                                                                                                                             path: result.data.Key,
//                                                                                                                                                                             type : 'video'
//                                                                                                                                                                         };
//                                                                                                                                                                         xotherpath.push(obj);
//                                                                                                                                                                     }).catch((error) => {
//                                                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                                                     });
//                                                                                                                                                                 }
//                                                                                                                                                             }else{
//                                                                                                                                                                 return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_VIDEO+'MB, please try again...!' }, res);
//                                                                                                                                                             }
//                                                                                                                                                         }else{
//                                                                                                                                                             return responseManager.badrequest({message : 'Only image or video file allow...!'}, res);
//                                                                                                                                                         }
//                                                                                                                                                     }else{
//                                                                                                                                                         return responseManager.badrequest({message : 'You can not upload more then 5 image...!'}, res);
//                                                                                                                                                     }
//                                                                                                                                                 }else if(file.fieldname == 'mobile_otherpath'){
//                                                                                                                                                     if(xmobile_otherpath && Array.isArray(xmobile_otherpath) && xmobile_otherpath.length <= 5){
//                                                                                                                                                         if (allowedContentTypes.imagearray.includes(file.mimetype)) {
//                                                                                                                                                             let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                             if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE){
//                                                                                                                                                                 if (sizeOfImageInMB <= 5) {
//                                                                                                                                                                     awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
//                                                                                                                                                                         let obj = {
//                                                                                                                                                                             path: result.data.Key,
//                                                                                                                                                                             type : 'image'
//                                                                                                                                                                         };
//                                                                                                                                                                         xmobile_otherpath.push(obj);
//                                                                                                                                                                     }).catch((error) => {
//                                                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                                                     });
//                                                                                                                                                                 } else {
//                                                                                                                                                                     awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
//                                                                                                                                                                         let obj = {
//                                                                                                                                                                             path: result.data.Key,
//                                                                                                                                                                             type : 'image'
//                                                                                                                                                                         };
//                                                                                                                                                                         xmobile_otherpath.push(obj);
//                                                                                                                                                                     }).catch((error) => {
//                                                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                                                     });
//                                                                                                                                                                 }
//                                                                                                                                                             }else{
//                                                                                                                                                                 return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
//                                                                                                                                                             }
//                                                                                                                                                         } else if(allowedContentTypes.videoarray.includes(file.mimetype)){
//                                                                                                                                                             let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
//                                                                                                                                                             if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO){
//                                                                                                                                                                 if (sizeOfImageInMB <= 5) {
//                                                                                                                                                                     awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'video').then((result) => {
//                                                                                                                                                                         let obj = {
//                                                                                                                                                                             path: result.data.Key,
//                                                                                                                                                                             type : 'video'
//                                                                                                                                                                         };
//                                                                                                                                                                         xmobile_otherpath.push(obj);
//                                                                                                                                                                     }).catch((error) => {
//                                                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                                                     });
//                                                                                                                                                                 } else {
//                                                                                                                                                                     awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'video').then((result) => {
//                                                                                                                                                                         let obj = {
//                                                                                                                                                                             path: result.data.Key,
//                                                                                                                                                                             type : 'video'
//                                                                                                                                                                         };
//                                                                                                                                                                         xmobile_otherpath.push(obj);
//                                                                                                                                                                     }).catch((error) => {
//                                                                                                                                                                         return responseManager.onError(error, res);
//                                                                                                                                                                     });
//                                                                                                                                                                 }
//                                                                                                                                                             }else{
//                                                                                                                                                                 return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_VIDEO+'MB, please try again...!' }, res);
//                                                                                                                                                             }
//                                                                                                                                                         }else{
//                                                                                                                                                             return responseManager.badrequest({message : 'Only image or video file allow...!'}, res);
//                                                                                                                                                         }
//                                                                                                                                                     }else{
//                                                                                                                                                         return responseManager.badrequest({message : 'You can not upload more then 5 image...!'}, res);
//                                                                                                                                                     }
//                                                                                                                                                 }
//                                                                                                                                                 next_file();
//                                                                                                                                             })().catch((error) => {
//                                                                                                                                                 return responseManager.onError(error, res);
//                                                                                                                                             });
//                                                                                                                                         }, async () => {
//                                                                                                                                             let updateobj = {
//                                                                                                                                                 en_product_name: en_name,
//                                                                                                                                                 gu_product_name: gu_name,
//                                                                                                                                                 hi_product_name: hi_name,
//                                                                                                                                                 mr_product_name: mr_name,
//                                                                                                                                                 en_description: en_description,
//                                                                                                                                                 gu_description: gu_description,
//                                                                                                                                                 hi_description: hi_description,
//                                                                                                                                                 mr_description: mr_description,
//                                                                                                                                                 bannerImage: xbannerImage,
//                                                                                                                                                 otherpath: xotherpath,
//                                                                                                                                                 mobile_banner: xmobile_banner,
//                                                                                                                                                 mobile_otherpath: xmobile_otherpath,
//                                                                                                                                                 ingredients: ingredients,
//                                                                                                                                                 howtouse: howtouse,
//                                                                                                                                                 combo_quantity: combo_quantity,
//                                                                                                                                                 iswebview: iswebview,
//                                                                                                                                                 ismobileview: ismobileview,
//                                                                                                                                                 iscombo: iscombo,
//                                                                                                                                                 cod: cod,
//                                                                                                                                                 is_free: is_free,
//                                                                                                                                                 is_cancellation: is_cancellation,
//                                                                                                                                                 is_refund: is_refund,
//                                                                                                                                                 isinternationalView: isinternationalView,
//                                                                                                                                                 updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                                 updatedAtTimestamp: Date.now()
//                                                                                                                                             };
//                                                                                                                                             await primary.model(constants.MODELS.product, productModel).findByIdAndUpdate(productid, updateobj);
//                                                                                                                                             let updatedProduct = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
//                                                                                                                                             async.forEachSeries(productDetails, (productDetail, next_productDetail) => {
//                                                                                                                                                 let discount_inr_per = 0.0;
//                                                                                                                                                 let discount_usd_per = 0.0;
//                                                                                                                                                 let discount_inr_amount = 0.0;
//                                                                                                                                                 let discount_usd_amount = 0.0;
//                                                                                                                                                 let inr_grossAmount = 0.0;
//                                                                                                                                                 let usd_grossAmount = 0.0;
//                                                                                                                                                 if (productDetail.discount_type === 'percentage') {
//                                                                                                                                                     discount_inr_per = productDetail.discount_inr;
//                                                                                                                                                     discount_usd_per = productDetail.discount_usd;
//                                                                                                                                                     discount_inr_amount = parseFloat(parseFloat(parseFloat(parseFloat(productDetail.inr_price) * parseFloat(discount_inr_per)) / 100).toFixed(2));
//                                                                                                                                                     discount_usd_amount = parseFloat(parseFloat(parseFloat(parseFloat(productDetail.usd_price) * parseFloat(discount_usd_per)) / 100).toFixed(2));
//                                                                                                                                                     inr_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
//                                                                                                                                                     usd_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
//                                                                                                                                                 } else if (productDetail.discount_type === 'amount') {
//                                                                                                                                                     let discountinrPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(productDetail.discount_inr).toFixed(2)) / parseFloat(parseFloat(productDetail.inr_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
//                                                                                                                                                     let discountusdPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(productDetail.discount_usd).toFixed(2)) / parseFloat(parseFloat(productDetail.usd_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
//                                                                                                                                                     discount_inr_per = parseFloat(discountinrPer);
//                                                                                                                                                     discount_usd_per = parseFloat(discountusdPer);
//                                                                                                                                                     discount_inr_amount = parseFloat(parseFloat(productDetail.discount_inr).toFixed(2));
//                                                                                                                                                     discount_usd_amount = parseFloat(parseFloat(productDetail.discount_usd).toFixed(2));
//                                                                                                                                                     inr_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
//                                                                                                                                                     usd_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
//                                                                                                                                                 } else {
//                                                                                                                                                     inr_grossAmount = parseFloat(parseFloat(productDetail.inr_price).toFixed(2));
//                                                                                                                                                     usd_grossAmount = parseFloat(parseFloat(productDetail.usd_price).toFixed(2));
//                                                                                                                                                 }
//                                                                                                                                                 // let inr_sgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                                 // let inr_cgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                                 // let inr_totalGst = parseFloat(parseFloat(parseFloat(inr_sgst) + parseFloat(inr_cgst)).toFixed(2));
//                                                                                                                                                 // let inr_price_withtax = parseFloat(parseFloat(parseFloat(inr_grossAmount) + parseFloat(inr_totalGst)).toFixed(2));
//                                                                                                                                                 // let usd_sgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                                 // let usd_cgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                                 // let usd_totalGst = parseFloat(parseFloat(parseFloat(usd_sgst) + parseFloat(usd_cgst)).toFixed(2));
//                                                                                                                                                 // let usd_price_withtax = parseFloat(parseFloat(parseFloat(usd_grossAmount) + parseFloat(usd_totalGst)).toFixed(2));
//                                                                                                                                                 let perpcs_inr_price = 0;
//                                                                                                                                                 let perpcs_usd_price = 0;
//                                                                                                                                                 let perpcs_inr_grossamount = 0;
//                                                                                                                                                 let perpcs_usd_grossamount = 0;
//                                                                                                                                                 if (combo_quantity > 0) {
//                                                                                                                                                     perpcs_inr_price = Math.ceil(productDetail.inr_price / combo_quantity);
//                                                                                                                                                     perpcs_usd_price = Math.ceil(productDetail.usd_price / combo_quantity);
//                                                                                                                                                     perpcs_inr_grossamount = Math.ceil(inr_grossAmount / combo_quantity);
//                                                                                                                                                     perpcs_usd_grossamount = Math.ceil(usd_grossAmount / combo_quantity);
//                                                                                                                                                 } else {
//                                                                                                                                                     perpcs_inr_price = Math.ceil(productDetail.inr_price);
//                                                                                                                                                     perpcs_usd_price = Math.ceil(productDetail.usd_price);
//                                                                                                                                                     perpcs_inr_grossamount = Math.ceil(inr_grossAmount);
//                                                                                                                                                     perpcs_usd_grossamount = Math.ceil(usd_grossAmount);
//                                                                                                                                                 }
//                                                                                                                                                 if(productDetail.search_tag && productDetail.search_tag.trim() != '' && productDetail.search_tag != null && productDetail.search_tag != undefined){
//                                                                                                                                                     if(productDetail.seo_title && productDetail.seo_title.trim() != '' && productDetail.seo_title != null && productDetail.seo_title != undefined){
//                                                                                                                                                         if(productDetail.seo_description && productDetail.seo_description.trim() != '' && productDetail.seo_description != null && productDetail.seo_description != undefined){
//                                                                                                                                                             if (productDetail.variantid && productDetail.variantid.trim() != '' && productDetail.variantid != null && mongoose.Types.ObjectId.isValid(productDetail.variantid)) {
//                                                                                                                                                                 (async () => {
//                                                                                                                                                                     let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(productDetail.variantid).lean();
//                                                                                                                                                                     if (variantData && variantData != null) {
//                                                                                                                                                                         let checksearchtagexist = await primary.model(constants.MODELS.variant, variantModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(variantData._id) }, search_tag: productDetail.search_tag }).lean();
//                                                                                                                                                                         if (checksearchtagexist == null) {
//                                                                                                                                                                             let updatevariantObj = {
//                                                                                                                                                                                 productId: new mongoose.Types.ObjectId(updatedProduct._id),
//                                                                                                                                                                                 sizeId: new mongoose.Types.ObjectId(productDetail.size),
//                                                                                                                                                                                 stock: parseInt(productDetail.stock),
//                                                                                                                                                                                 inr_price: parseFloat(productDetail.inr_price),
//                                                                                                                                                                                 usd_price: parseFloat(productDetail.usd_price),
//                                                                                                                                                                                 perpcs_inr_price: perpcs_inr_price,
//                                                                                                                                                                                 perpcs_usd_price: perpcs_usd_price,
//                                                                                                                                                                                 perpcs_inr_grossamount: perpcs_inr_grossamount,
//                                                                                                                                                                                 perpcs_usd_grossamount: perpcs_usd_grossamount,
//                                                                                                                                                                                 // inr_sgst: inr_sgst,
//                                                                                                                                                                                 // usd_sgst: usd_sgst,
//                                                                                                                                                                                 // inr_cgst: inr_cgst,
//                                                                                                                                                                                 // usd_cgst: usd_cgst,
//                                                                                                                                                                                 // total_inr_gst: inr_totalGst,
//                                                                                                                                                                                 // total_usd_gst: usd_totalGst,
//                                                                                                                                                                                 discount_type: (productDetail.discount_type.trim() != '') ? productDetail.discount_type : '',
//                                                                                                                                                                                 discount_inr_per: discount_inr_per,
//                                                                                                                                                                                 discount_usd_per: discount_usd_per,
//                                                                                                                                                                                 discount_inr_amount: discount_inr_amount,
//                                                                                                                                                                                 discount_usd_amount: discount_usd_amount,
//                                                                                                                                                                                 inr_gross_amount: inr_grossAmount,
//                                                                                                                                                                                 usd_gross_amount: usd_grossAmount,
//                                                                                                                                                                                 dimension_unit: productDetail.dimension_unit,
//                                                                                                                                                                                 productlength: productDetail.productlength,
//                                                                                                                                                                                 width: productDetail.width,
//                                                                                                                                                                                 height: productDetail.height,
//                                                                                                                                                                                 weight_unit: productDetail.weight_unit,
//                                                                                                                                                                                 weight: productDetail.weight,
//                                                                                                                                                                                 search_tag: (productDetail.search_tag && productDetail.search_tag.trim() != '') ? productDetail.search_tag : '',
//                                                                                                                                                                                 seo_title : productDetail.seo_title,
//                                                                                                                                                                                 seo_description : productDetail.seo_description,
//                                                                                                                                                                                 // inr_price_withtax: inr_price_withtax,
//                                                                                                                                                                                 // usd_price_withtax: usd_price_withtax,
//                                                                                                                                                                                 status: productDetail.status,
//                                                                                                                                                                                 internationalView: isinternationalView,
//                                                                                                                                                                                 updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                                                                 updatedAtTimestamp: Date.now()
//                                                                                                                                                                             };
//                                                                                                                                                                             let updateVariant = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantData._id, updatevariantObj);
//                                                                                                                                                                         } else {
//                                                                                                                                                                             return responseManager.badrequest({ message: 'Product search tag already exist...!' }, res);
//                                                                                                                                                                         }
//                                                                                                                                                                     } else {
//                                                                                                                                                                         return responseManager.badrequest({ message: 'Invalid variant to update variant...!' }, res);
//                                                                                                                                                                     }
//                                                                                                                                                                 })().catch((error) => {
//                                                                                                                                                                     return responseManager.onError(error, res);
//                                                                                                                                                                 });
//                                                                                                                                                             } else {
//                                                                                                                                                                 (async () => {
//                                                                                                                                                                     let checkExistsearchtag = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: productDetail.search_tag }).lean();
//                                                                                                                                                                     if (checkExistsearchtag == null) {
//                                                                                                                                                                         let makeId = helper.makeid(8);
//                                                                                                                                                                         // let SKUID = helper.makeSKUID(makeId, category);
//                                                                                                                                                                         let variantObj = {
//                                                                                                                                                                             productId: new mongoose.Types.ObjectId(updatedProduct._id),
//                                                                                                                                                                             sizeId: new mongoose.Types.ObjectId(productDetail.size),
//                                                                                                                                                                             SKUID: makeId.trim(),
//                                                                                                                                                                             stock: parseInt(productDetail.stock),
//                                                                                                                                                                             inr_price: parseFloat(productDetail.inr_price),
//                                                                                                                                                                             usd_price: parseFloat(productDetail.usd_price),
//                                                                                                                                                                             perpcs_inr_price: perpcs_inr_price,
//                                                                                                                                                                             perpcs_usd_price: perpcs_usd_price,
//                                                                                                                                                                             perpcs_inr_grossamount: perpcs_inr_grossamount,
//                                                                                                                                                                             perpcs_usd_grossamount: perpcs_usd_grossamount,
//                                                                                                                                                                             // inr_sgst: inr_sgst,
//                                                                                                                                                                             // usd_sgst: usd_sgst,
//                                                                                                                                                                             // inr_cgst: inr_cgst,
//                                                                                                                                                                             // usd_cgst: usd_cgst,
//                                                                                                                                                                             // total_inr_gst: inr_totalGst,
//                                                                                                                                                                             // total_usd_gst: usd_totalGst,
//                                                                                                                                                                             discount_type: (productDetail.discount_type.trim() != '') ? productDetail.discount_type : '',
//                                                                                                                                                                             discount_inr_per: discount_inr_per,
//                                                                                                                                                                             discount_usd_per: discount_usd_per,
//                                                                                                                                                                             discount_inr_amount: discount_inr_amount,
//                                                                                                                                                                             discount_usd_amount: discount_usd_amount,
//                                                                                                                                                                             inr_gross_amount: inr_grossAmount,
//                                                                                                                                                                             usd_gross_amount: usd_grossAmount,
//                                                                                                                                                                             // inr_price_withtax: inr_price_withtax,
//                                                                                                                                                                             // usd_price_withtax: usd_price_withtax,
//                                                                                                                                                                             dimension_unit: productDetail.dimension_unit,
//                                                                                                                                                                             productlength: productDetail.productlength,
//                                                                                                                                                                             width: productDetail.width,
//                                                                                                                                                                             height: productDetail.height,
//                                                                                                                                                                             weight_unit: productDetail.weight_unit,
//                                                                                                                                                                             weight: productDetail.weight,
//                                                                                                                                                                             search_tag: (productDetail.search_tag && productDetail.search_tag.trim() != '') ? productDetail.search_tag : '',
//                                                                                                                                                                             seo_title : productDetail.seo_title,
//                                                                                                                                                                             seo_description : productDetail.seo_description,
//                                                                                                                                                                             status: productDetail.status,
//                                                                                                                                                                             internationalView: isinternationalView,
//                                                                                                                                                                             updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                                                             updatedAtTimestamp: Date.now()
//                                                                                                                                                                         };
//                                                                                                                                                                         // (async () => {
//                                                                                                                                                                         let newVariant = await primary.model(constants.MODELS.variant, variantModel).create(variantObj);
//                                                                                                                                                                     } else {
//                                                                                                                                                                         return responseManager.badrequest({ message: 'Product search tag already exist...!' }, res);
//                                                                                                                                                                     }
//                                                                                                                                                                 })().catch((error) => {
//                                                                                                                                                                     return responseManager.onError(error, res);
//                                                                                                                                                                 });
//                                                                                                                                                             }
//                                                                                                                                                         }else{
//                                                                                                                                                             return responseManager.badrequest({message : 'Invalid product seo description...!'}, res);
//                                                                                                                                                         }
//                                                                                                                                                     }else{
//                                                                                                                                                         return responseManager.badrequest({message : 'Invalid product seo title...!'}, res);
//                                                                                                                                                     }
//                                                                                                                                                 }else{
//                                                                                                                                                     return responseManager.badrequest({message : 'Invalid product search tag...!'}, res);
//                                                                                                                                                 }
//                                                                                                                                                 next_productDetail();
//                                                                                                                                             }, () => {
//                                                                                                                                                 return responseManager.onSuccess('Product updated successfully...', 1, res);
//                                                                                                                                             });
//                                                                                                                                         });
//                                                                                                                                     }else{
//                                                                                                                                         let updateobj = {
//                                                                                                                                             en_product_name: en_name,
//                                                                                                                                             gu_product_name: gu_name,
//                                                                                                                                             hi_product_name: hi_name,
//                                                                                                                                             mr_product_name: mr_name,
//                                                                                                                                             en_description: en_description,
//                                                                                                                                             gu_description: gu_description,
//                                                                                                                                             hi_description: hi_description,
//                                                                                                                                             mr_description: mr_description,
//                                                                                                                                             ingredients: ingredients,
//                                                                                                                                             howtouse: howtouse,
//                                                                                                                                             combo_quantity: combo_quantity,
//                                                                                                                                             iswebview: iswebview,
//                                                                                                                                             ismobileview: ismobileview,
//                                                                                                                                             iscombo: iscombo,
//                                                                                                                                             cod: cod,
//                                                                                                                                             is_free: is_free,
//                                                                                                                                             is_cancellation: is_cancellation,
//                                                                                                                                             is_refund: is_refund,
//                                                                                                                                             isinternationalView: isinternationalView,
//                                                                                                                                             updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                             updatedAtTimestamp: Date.now()
//                                                                                                                                         };
//                                                                                                                                         await primary.model(constants.MODELS.product, productModel).findByIdAndUpdate(productid, updateobj);
//                                                                                                                                         let updatedProduct = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
//                                                                                                                                         async.forEachSeries(productDetails, (productDetail, next_productDetail) => {
//                                                                                                                                             let discount_inr_per = 0.0;
//                                                                                                                                             let discount_usd_per = 0.0;
//                                                                                                                                             let discount_inr_amount = 0.0;
//                                                                                                                                             let discount_usd_amount = 0.0;
//                                                                                                                                             let inr_grossAmount = 0.0;
//                                                                                                                                             let usd_grossAmount = 0.0;
//                                                                                                                                             if (productDetail.discount_type === 'percentage') {
//                                                                                                                                                 discount_inr_per = productDetail.discount_inr;
//                                                                                                                                                 discount_usd_per = productDetail.discount_usd;
//                                                                                                                                                 discount_inr_amount = parseFloat(parseFloat(parseFloat(parseFloat(productDetail.inr_price) * parseFloat(discount_inr_per)) / 100).toFixed(2));
//                                                                                                                                                 discount_usd_amount = parseFloat(parseFloat(parseFloat(parseFloat(productDetail.usd_price) * parseFloat(discount_usd_per)) / 100).toFixed(2));
//                                                                                                                                                 inr_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
//                                                                                                                                                 usd_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
//                                                                                                                                             } else if (productDetail.discount_type === 'amount') {
//                                                                                                                                                 let discountinrPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(productDetail.discount_inr).toFixed(2)) / parseFloat(parseFloat(productDetail.inr_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
//                                                                                                                                                 let discountusdPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(productDetail.discount_usd).toFixed(2)) / parseFloat(parseFloat(productDetail.usd_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
//                                                                                                                                                 discount_inr_per = parseFloat(discountinrPer);
//                                                                                                                                                 discount_usd_per = parseFloat(discountusdPer);
//                                                                                                                                                 discount_inr_amount = parseFloat(parseFloat(productDetail.discount_inr).toFixed(2));
//                                                                                                                                                 discount_usd_amount = parseFloat(parseFloat(productDetail.discount_usd).toFixed(2));
//                                                                                                                                                 inr_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
//                                                                                                                                                 usd_grossAmount = parseFloat(parseFloat(parseFloat(productDetail.usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
//                                                                                                                                             } else {
//                                                                                                                                                 inr_grossAmount = parseFloat(parseFloat(productDetail.inr_price).toFixed(2));
//                                                                                                                                                 usd_grossAmount = parseFloat(parseFloat(productDetail.usd_price).toFixed(2));
//                                                                                                                                             }
//                                                                                                                                             // let inr_sgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                             // let inr_cgst = parseFloat(parseFloat(parseFloat(parseFloat(inr_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                             // let inr_totalGst = parseFloat(parseFloat(parseFloat(inr_sgst) + parseFloat(inr_cgst)).toFixed(2));
//                                                                                                                                             // let inr_price_withtax = parseFloat(parseFloat(parseFloat(inr_grossAmount) + parseFloat(inr_totalGst)).toFixed(2));
//                                                                                                                                             // let usd_sgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                             // let usd_cgst = parseFloat(parseFloat(parseFloat(parseFloat(usd_grossAmount) * 9) / 100).toFixed(2));
//                                                                                                                                             // let usd_totalGst = parseFloat(parseFloat(parseFloat(usd_sgst) + parseFloat(usd_cgst)).toFixed(2));
//                                                                                                                                             // let usd_price_withtax = parseFloat(parseFloat(parseFloat(usd_grossAmount) + parseFloat(usd_totalGst)).toFixed(2));
//                                                                                                                                             let perpcs_inr_price = 0;
//                                                                                                                                             let perpcs_usd_price = 0;
//                                                                                                                                             let perpcs_inr_grossamount = 0;
//                                                                                                                                             let perpcs_usd_grossamount = 0;
//                                                                                                                                             if (combo_quantity > 0) {
//                                                                                                                                                 perpcs_inr_price = Math.ceil(productDetail.inr_price / combo_quantity);
//                                                                                                                                                 perpcs_usd_price = Math.ceil(productDetail.usd_price / combo_quantity);
//                                                                                                                                                 perpcs_inr_grossamount = Math.ceil(inr_grossAmount / combo_quantity);
//                                                                                                                                                 perpcs_usd_grossamount = Math.ceil(usd_grossAmount / combo_quantity);
//                                                                                                                                             } else {
//                                                                                                                                                 perpcs_inr_price = Math.ceil(productDetail.inr_price);
//                                                                                                                                                 perpcs_usd_price = Math.ceil(productDetail.usd_price);
//                                                                                                                                                 perpcs_inr_grossamount = Math.ceil(inr_grossAmount);
//                                                                                                                                                 perpcs_usd_grossamount = Math.ceil(usd_grossAmount);
//                                                                                                                                             }
//                                                                                                                                             if(productDetail.search_tag && productDetail.search_tag.trim() != '' && productDetail.search_tag != null && productDetail.search_tag != undefined){
//                                                                                                                                                 if(productDetail.seo_title && productDetail.seo_title.trim() != '' && productDetail.seo_title != null && productDetail.seo_title != undefined){
//                                                                                                                                                     if(productDetail.seo_description && productDetail.seo_description.trim() != '' && productDetail.seo_description != null && productDetail.seo_description != undefined){
//                                                                                                                                                         if (productDetail.variantid && productDetail.variantid.trim() != '' && productDetail.variantid != null && mongoose.Types.ObjectId.isValid(productDetail.variantid)) {
//                                                                                                                                                             (async () => {
//                                                                                                                                                                 let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(productDetail.variantid).lean();
//                                                                                                                                                                 if (variantData && variantData != null) {
//                                                                                                                                                                     let checksearchtagexist = await primary.model(constants.MODELS.variant, variantModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(variantData._id) }, search_tag: productDetail.search_tag }).lean();
//                                                                                                                                                                     if (checksearchtagexist == null) {
//                                                                                                                                                                         let updatevariantObj = {
//                                                                                                                                                                             productId: new mongoose.Types.ObjectId(updatedProduct._id),
//                                                                                                                                                                             sizeId: new mongoose.Types.ObjectId(productDetail.size),
//                                                                                                                                                                             stock: parseInt(productDetail.stock),
//                                                                                                                                                                             inr_price: parseFloat(productDetail.inr_price),
//                                                                                                                                                                             usd_price: parseFloat(productDetail.usd_price),
//                                                                                                                                                                             perpcs_inr_price: perpcs_inr_price,
//                                                                                                                                                                             perpcs_usd_price: perpcs_usd_price,
//                                                                                                                                                                             perpcs_inr_grossamount: perpcs_inr_grossamount,
//                                                                                                                                                                             perpcs_usd_grossamount: perpcs_usd_grossamount,
//                                                                                                                                                                             // inr_sgst: inr_sgst,
//                                                                                                                                                                             // usd_sgst: usd_sgst,
//                                                                                                                                                                             // inr_cgst: inr_cgst,
//                                                                                                                                                                             // usd_cgst: usd_cgst,
//                                                                                                                                                                             // total_inr_gst: inr_totalGst,
//                                                                                                                                                                             // total_usd_gst: usd_totalGst,
//                                                                                                                                                                             discount_type: (productDetail.discount_type.trim() != '') ? productDetail.discount_type : '',
//                                                                                                                                                                             discount_inr_per: discount_inr_per,
//                                                                                                                                                                             discount_usd_per: discount_usd_per,
//                                                                                                                                                                             discount_inr_amount: discount_inr_amount,
//                                                                                                                                                                             discount_usd_amount: discount_usd_amount,
//                                                                                                                                                                             inr_gross_amount: inr_grossAmount,
//                                                                                                                                                                             usd_gross_amount: usd_grossAmount,
//                                                                                                                                                                             dimension_unit: productDetail.dimension_unit,
//                                                                                                                                                                             productlength: productDetail.productlength,
//                                                                                                                                                                             width: productDetail.width,
//                                                                                                                                                                             height: productDetail.height,
//                                                                                                                                                                             weight_unit: productDetail.weight_unit,
//                                                                                                                                                                             weight: productDetail.weight,
//                                                                                                                                                                             search_tag: (productDetail.search_tag && productDetail.search_tag.trim() != '') ? productDetail.search_tag : '',
//                                                                                                                                                                             seo_title : productDetail.seo_title,
//                                                                                                                                                                             seo_description : productDetail.seo_description,
//                                                                                                                                                                             // inr_price_withtax: inr_price_withtax,
//                                                                                                                                                                             // usd_price_withtax: usd_price_withtax,
//                                                                                                                                                                             status: productDetail.status,
//                                                                                                                                                                             internationalView: isinternationalView,
//                                                                                                                                                                             updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                                                             updatedAtTimestamp: Date.now()
//                                                                                                                                                                         };
//                                                                                                                                                                         let updateVariant = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantData._id, updatevariantObj);
//                                                                                                                                                                     } else {
//                                                                                                                                                                         return responseManager.badrequest({ message: 'Product search tag already exist...!' }, res);
//                                                                                                                                                                     }
//                                                                                                                                                                 } else {
//                                                                                                                                                                     return responseManager.badrequest({ message: 'Invalid variant to update variant...!' }, res);
//                                                                                                                                                                 }
//                                                                                                                                                             })().catch((error) => {
//                                                                                                                                                                 return responseManager.onError(error, res);
//                                                                                                                                                             });
//                                                                                                                                                         } else {
//                                                                                                                                                             (async () => {
//                                                                                                                                                                 let checkExistsearchtag = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: productDetail.search_tag }).lean();
//                                                                                                                                                                 if (checkExistsearchtag == null) {
//                                                                                                                                                                     let makeId = helper.makeid(8);
//                                                                                                                                                                     // let SKUID = helper.makeSKUID(makeId, category);
//                                                                                                                                                                     let variantObj = {
//                                                                                                                                                                         productId: new mongoose.Types.ObjectId(updatedProduct._id),
//                                                                                                                                                                         sizeId: new mongoose.Types.ObjectId(productDetail.size),
//                                                                                                                                                                         SKUID: makeId.trim(),
//                                                                                                                                                                         stock: parseInt(productDetail.stock),
//                                                                                                                                                                         inr_price: parseFloat(productDetail.inr_price),
//                                                                                                                                                                         usd_price: parseFloat(productDetail.usd_price),
//                                                                                                                                                                         perpcs_inr_price: perpcs_inr_price,
//                                                                                                                                                                         perpcs_usd_price: perpcs_usd_price,
//                                                                                                                                                                         perpcs_inr_grossamount: perpcs_inr_grossamount,
//                                                                                                                                                                         perpcs_usd_grossamount: perpcs_usd_grossamount,
//                                                                                                                                                                         // inr_sgst: inr_sgst,
//                                                                                                                                                                         // usd_sgst: usd_sgst,
//                                                                                                                                                                         // inr_cgst: inr_cgst,
//                                                                                                                                                                         // usd_cgst: usd_cgst,
//                                                                                                                                                                         // total_inr_gst: inr_totalGst,
//                                                                                                                                                                         // total_usd_gst: usd_totalGst,
//                                                                                                                                                                         discount_type: (productDetail.discount_type.trim() != '') ? productDetail.discount_type : '',
//                                                                                                                                                                         discount_inr_per: discount_inr_per,
//                                                                                                                                                                         discount_usd_per: discount_usd_per,
//                                                                                                                                                                         discount_inr_amount: discount_inr_amount,
//                                                                                                                                                                         discount_usd_amount: discount_usd_amount,
//                                                                                                                                                                         inr_gross_amount: inr_grossAmount,
//                                                                                                                                                                         usd_gross_amount: usd_grossAmount,
//                                                                                                                                                                         // inr_price_withtax: inr_price_withtax,
//                                                                                                                                                                         // usd_price_withtax: usd_price_withtax,
//                                                                                                                                                                         dimension_unit: productDetail.dimension_unit,
//                                                                                                                                                                         productlength: productDetail.productlength,
//                                                                                                                                                                         width: productDetail.width,
//                                                                                                                                                                         height: productDetail.height,
//                                                                                                                                                                         weight_unit: productDetail.weight_unit,
//                                                                                                                                                                         weight: productDetail.weight,
//                                                                                                                                                                         search_tag: (productDetail.search_tag && productDetail.search_tag.trim() != '') ? productDetail.search_tag : '',
//                                                                                                                                                                         seo_title : productDetail.seo_title,
//                                                                                                                                                                         seo_description : productDetail.seo_description,
//                                                                                                                                                                         status: productDetail.status,
//                                                                                                                                                                         internationalView: isinternationalView,
//                                                                                                                                                                         updatedBy: new mongoose.Types.ObjectId(req.token.adminId),
//                                                                                                                                                                         updatedAtTimestamp: Date.now()
//                                                                                                                                                                     };
//                                                                                                                                                                     // (async () => {
//                                                                                                                                                                     let newVariant = await primary.model(constants.MODELS.variant, variantModel).create(variantObj);
//                                                                                                                                                                 } else {
//                                                                                                                                                                     return responseManager.badrequest({ message: 'Product search tag already exist...!' }, res);
//                                                                                                                                                                 }
//                                                                                                                                                             })().catch((error) => {
//                                                                                                                                                                 return responseManager.onError(error, res);
//                                                                                                                                                             });
//                                                                                                                                                         }
//                                                                                                                                                     }else{
//                                                                                                                                                         return responseManager.badrequest({message : 'Invalid product seo description...!'}, res);
//                                                                                                                                                     }
//                                                                                                                                                 }else{
//                                                                                                                                                     return responseManager.badrequest({message : 'Invalid product seo title...!'}, res);
//                                                                                                                                                 }
//                                                                                                                                             }else{
//                                                                                                                                                 return responseManager.badrequest({message : 'Invalid product search tag...!'}, res);
//                                                                                                                                             }
//                                                                                                                                             next_productDetail();
//                                                                                                                                         }, () => {
//                                                                                                                                             return responseManager.onSuccess('Product updated successfully...', 1, res);
//                                                                                                                                         });
//                                                                                                                                     }
//                                                                                                                                 }
//                                                                                                                             } else {
//                                                                                                                                 return responseManager.badrequest({ message: 'Invalid product to update product...!' }, res);
//                                                                                                                             }
//                                                                                                                         })().catch((error) => {
//                                                                                                                             return responseManager.onError(error, res);
//                                                                                                                         });
//                                                                                                                     } else {
//                                                                                                                         return responseManager.badrequest({ message: 'Invalid product to update product...!' }, res);
//                                                                                                                     }
//                                                                                                                 }
//                                                                                                             }).catch((error) => {
//                                                                                                                 return responseManager.badrequest({ message: 'Invalid product details...!' }, res);
//                                                                                                             });
//                                                                                                         } else {
//                                                                                                             return responseManager.badrequest({ message: 'Please add minimum one variant...!' }, res);
//                                                                                                         }
//                                                                                                     } else {
//                                                                                                         return responseManager.badrequest({ message: 'Invalid how to use...!' }, res);
//                                                                                                     }
//                                                                                                 } else {
//                                                                                                     return responseManager.badrequest({ message: 'Invalid ingredients...!' }, res);
//                                                                                                 }
//                                                                                             } else {
//                                                                                                 return responseManager.badrequest({ message: 'Invalid refund status...!' }, res);
//                                                                                             }
//                                                                                         } else {
//                                                                                             return responseManager.badrequest({ message: 'Invalid internationalView status...!' }, res);
//                                                                                         }
//                                                                                     } else {
//                                                                                         return responseManager.badrequest({ message: 'Invalid cancellation status...!' }, res);
//                                                                                     }
//                                                                                 } else {
//                                                                                     return responseManager.badrequest({ message: 'Invalid free delivery status...!' }, res);
//                                                                                 }
//                                                                             } else {
//                                                                                 return responseManager.badrequest({ message: 'Invalid combo quantity...!' }, res);
//                                                                             }
//                                                                         } else {
//                                                                             return responseManager.badrequest({ message: 'Invalid cod status...!' }, res);
//                                                                         }
//                                                                     } else {
//                                                                         return responseManager.badrequest({ message: 'Invalid combo status...!' }, res);
//                                                                     }
//                                                                 } else {
//                                                                     return responseManager.badrequest({ message: 'Invalid mobileview status...!' }, res);
//                                                                 }
//                                                             } else {
//                                                                 return responseManager.badrequest({ message: 'Invalid webview status...!' }, res);
//                                                             }
                                       
//                                         } else {
//                                             return responseManager.badrequest({ message: 'Invalid description in marathi...!' }, res);
//                                         }
//                                     } else {
//                                         return responseManager.badrequest({ message: 'Invalid description in gujarati...!' }, res);
//                                     }
//                                 } else {
//                                     return responseManager.badrequest({ message: 'Invalid description in hindi...!' }, res);
//                                 }
//                             } else {
//                                 return responseManager.badrequest({ message: 'Invalid description in english...!' }, res);
//                             }
//                         } else {
//                             return responseManager.badrequest({ message: 'Invalid product name in marathi...!' }, res);
//                         }
//                     } else {
//                         return responseManager.badrequest({ message: 'Invalid product name in hindi...!' }, res);
//                     }
//                 } else {
//                     return responseManager.badrequest({ message: 'Invalid product name in gujarati...!' }, res);
//                 }
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid product name in english...!' }, res);
//             }
//         } else {
//             return responseManager.unauthorisedRequest(res);
//         }
//     } else {
//         return responseManager.unauthorisedRequest(res);
//     }
// }