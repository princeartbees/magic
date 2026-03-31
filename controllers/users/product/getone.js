const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const sizeModel = require('../../../models/sizes.model');
const reviewModel = require('../../../models/reviews.model');
const cartModel = require('../../../models/carts.model');
const wishlistModel = require('../../../models/wishlists.model');
const productcouponModel = require('../../../models/productcoupon.model');
exports.getoneproduct = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { variantid, from, slug, language } = req.body;
    let selectkey = '_id en_product_name en_description bannerImage mobile_banner mobile_otherpath otherpath ingredients howtouse iscombo combo_quantity cod is_free is_cancellation is_refund';
    let bestsellarproductkey = '_id en_product_name en_description bannerImage mobile_banner iscombo combo_quantity';
    if(language && language.trim() != '' && language === 'gujarati'){
        selectkey = '_id gu_product_name gu_description bannerImage mobile_banner mobile_otherpath otherpath ingredients howtouse iscombo combo_quantity cod is_free is_cancellation is_refund';
        bestsellarproductkey = '_id gu_product_name gu_description bannerImage mobile_banner iscombo combo_quantity';
    }else if(language && language.trim() != '' && language === 'hindi'){
        selectkey = '_id hi_product_name hi_description bannerImage mobile_banner mobile_otherpath otherpath ingredients howtouse iscombo combo_quantity cod is_free is_cancellation is_refund';
        bestsellarproductkey = '_id hi_product_name hi_description bannerImage mobile_banner iscombo combo_quantity';
    }else if(language && language.trim() != '' && language === 'marathi'){
        selectkey = '_id mr_product_name mr_description bannerImage mobile_banner mobile_otherpath otherpath ingredients howtouse iscombo combo_quantity cod is_free is_cancellation is_refund';
        bestsellarproductkey = '_id mr_product_name mr_description bannerImage mobile_banner iscombo combo_quantity';
    }
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (variantid && variantid.trim() != '' && mongoose.Types.ObjectId.isValid(variantid)) {
                if (userData.base_currency === 'INR') {
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                    ]).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                    let sizedata = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id) }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                    variantData.size = sizedata;
                    if (from && from == 'mobile') {
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'INR', ismobileview: true, variant: new mongoose.Types.ObjectId(variantid) }).lean();
                        variantData.aplicablecoupon = couponData;
                        let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, iscombo: true }).select('_id').lean();
                        let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true }).populate([
                            { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                        ]).sort({ orderCount: -1 }).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                        variantData.topsellingcombo = sellingcombo;
                    } else if (from && from == 'web') {
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'INR', iswebview: true, variant: new mongoose.Types.ObjectId(variantid) }).lean();
                        variantData.aplicablecoupon = couponData;
                        let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true, iscombo: true }).select('_id').lean();
                        let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true }).populate([
                            { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                        ]).sort({ orderCount: -1 }).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                        variantData.topsellingcombo = sellingcombo;
                    }
                    let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid) }).select('rating').lean();
                    // let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                    // let totalFourRating = allRating.filter(d => d.rating == 4).length;
                    // let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                    // let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                    // let totalOneRating = allRating.filter(d => d.rating == 1).length;
                    let totalRating = parseInt(allRating.length);
                    // variantData.fiveRating = parseInt(totalFiveRating);
                    // variantData.fourRating = parseInt(totalFourRating);
                    // variantData.threeRating = parseInt(totalThreeRating);
                    // variantData.twoRating = parseInt(totalTwoRating);
                    // variantData.oneRating = parseInt(totalOneRating);
                    variantData.totalRatings = parseInt(totalRating);
                    let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                    if (cartData && cartData != null && cartData.cartItem.length > 0) {
                        let exist = cartData.cartItem.some((item) => item.variantId.toString() === variantid.toString());
                        variantData.in_cart = exist;
                    } else {
                        variantData.in_cart = false;
                    }
                    let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                    if (wishlistData && wishlistData != null && wishlistData.variants.length > 0) {
                        let wishlistExist = wishlistData.variants.some((obj) => obj.variantId.toString() === variantid.toString());
                        variantData.in_wishlist = wishlistExist;
                    } else {
                        variantData.in_wishlist = false;
                    }
                    return responseManager.onSuccess('Product details...', variantData, res);
                } else {
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                    ]).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                    let sizedata = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id), internationalView: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                    variantData.size = sizedata;
                    if (from && from == 'mobile') {
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'USD', ismobileview: true, variant: new mongoose.Types.ObjectId(variantid) }).lean();
                        variantData.aplicablecoupon = couponData;
                        let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, iscombo: true }).select('_id').lean();
                        let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true, internationalView: true }).populate([
                            { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                        ]).sort({ orderCount: -1 }).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                        variantData.topsellingcombo = sellingcombo;
                    } else if (from && from == 'web') {
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'USD', iswebview: true, variant: new mongoose.Types.ObjectId(variantid) }).lean();
                        variantData.aplicablecoupon = couponData;
                        let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true, iscombo: true }).select('_id').lean();
                        let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true, internationalView: true }).populate([
                            { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                        ]).sort({ orderCount: -1 }).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                        variantData.topsellingcombo = sellingcombo;
                    }
                    let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid) }).select('rating').lean();
                    // let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                    // let totalFourRating = allRating.filter(d => d.rating == 4).length;
                    // let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                    // let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                    // let totalOneRating = allRating.filter(d => d.rating == 1).length;
                    let totalRating = parseInt(allRating.length);
                    // variantData.fiveRating = parseInt(totalFiveRating);
                    // variantData.fourRating = parseInt(totalFourRating);
                    // variantData.threeRating = parseInt(totalThreeRating);
                    // variantData.twoRating = parseInt(totalTwoRating);
                    // variantData.oneRating = parseInt(totalOneRating);
                    variantData.totalRatings = parseInt(totalRating);
                    let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                    if (cartData && cartData != null && cartData.cartItem.length > 0) {
                        let exist = cartData.cartItem.some((item) => item.variantId.toString() === variantid.toString());
                        variantData.in_cart = exist;
                    } else {
                        variantData.in_cart = false;
                    }
                    let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                    if (wishlistData && wishlistData != null && wishlistData.variants.length > 0) {
                        let wishlistExist = wishlistData.variants.some((obj) => obj.variantId.toString() === variantid.toString());
                        variantData.in_wishlist = wishlistExist;
                    } else {
                        variantData.in_wishlist = false;
                    }
                    return responseManager.onSuccess('Product details...', variantData, res);
                }
            } else if (slug && slug.trim() != '' && slug != null && slug != undefined) {
                if (userData.base_currency === 'INR') {
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: slug }).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                    ]).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                    if (variantData && variantData != null) {
                        let sizedata = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id) }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                        variantData.size = sizedata;
                        if (from && from == 'mobile') {
                            let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'INR', ismobileview: true, variant: new mongoose.Types.ObjectId(variantData._id) }).lean();
                            variantData.aplicablecoupon = couponData;
                            let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, iscombo: true }).select('_id').lean();
                            let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true }).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                            ]).sort({ orderCount: -1 }).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                            variantData.topsellingcombo = sellingcombo;
                        } else if (from && from == 'web') {
                            let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'INR', iswebview: true, variant: new mongoose.Types.ObjectId(variantData._id) }).lean();
                            variantData.aplicablecoupon = couponData;
                            let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true, iscombo: true }).select('_id').lean();
                            let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true }).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                            ]).sort({ orderCount: -1 }).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                            variantData.topsellingcombo = sellingcombo;
                        }
                        let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantData._id) }).select('rating').lean();
                        // let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                        // let totalFourRating = allRating.filter(d => d.rating == 4).length;
                        // let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                        // let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                        // let totalOneRating = allRating.filter(d => d.rating == 1).length;
                        let totalRating = parseInt(allRating.length);
                        // variantData.fiveRating = parseInt(totalFiveRating);
                        // variantData.fourRating = parseInt(totalFourRating);
                        // variantData.threeRating = parseInt(totalThreeRating);
                        // variantData.twoRating = parseInt(totalTwoRating);
                        // variantData.oneRating = parseInt(totalOneRating);
                        variantData.totalRatings = parseInt(totalRating);
                        let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                        if (cartData && cartData != null && cartData.cartItem.length > 0) {
                            let exist = cartData.cartItem.some((item) => item.variantId.toString() === variantData._id.toString());
                            variantData.in_cart = exist;
                        } else {
                            variantData.in_cart = false;
                        }
                        let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                        if (wishlistData && wishlistData != null && wishlistData.variants.length > 0) {
                            let wishlistExist = wishlistData.variants.some((obj) => obj.variantId.toString() === variantData._id.toString());
                            variantData.in_wishlist = wishlistExist;
                        } else {
                            variantData.in_wishlist = false;
                        }
                        return responseManager.onSuccess('Product details...', variantData, res);
                    } else {
                        return responseManager.badrequest({ message: 'Invalid variant details...!' }, res);
                    }
                } else {
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: slug }).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                    ]).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                    if (variantData && variantData != null) {
                        let sizedata = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id), internationalView: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                        variantData.size = sizedata;
                        if (from && from == 'mobile') {
                            let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'USD', ismobileview: true, variant: new mongoose.Types.ObjectId(variantData._id) }).lean();
                            variantData.aplicablecoupon = couponData;
                            let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, iscombo: true }).select('_id').lean();
                            let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true, internationalView: true }).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                            ]).sort({ orderCount: -1 }).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                            variantData.topsellingcombo = sellingcombo;
                        } else if (from && from == 'web') {
                            let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'USD', iswebview: true, variant: new mongoose.Types.ObjectId(variantData._id) }).lean();
                            variantData.aplicablecoupon = couponData;
                            let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true, iscombo: true }).select('_id').lean();
                            let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true, internationalView: true }).populate([
                                { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                                { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                            ]).sort({ orderCount: -1 }).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                            variantData.topsellingcombo = sellingcombo;
                        }
                        let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantData._id) }).select('rating').lean();
                        // let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                        // let totalFourRating = allRating.filter(d => d.rating == 4).length;
                        // let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                        // let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                        // let totalOneRating = allRating.filter(d => d.rating == 1).length;
                        let totalRating = parseInt(allRating.length);
                        // variantData.fiveRating = parseInt(totalFiveRating);
                        // variantData.fourRating = parseInt(totalFourRating);
                        // variantData.threeRating = parseInt(totalThreeRating);
                        // variantData.twoRating = parseInt(totalTwoRating);
                        // variantData.oneRating = parseInt(totalOneRating);
                        variantData.totalRatings = parseInt(totalRating);
                        let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                        if (cartData && cartData != null && cartData.cartItem.length > 0) {
                            let exist = cartData.cartItem.some((item) => item.variantId.toString() === variantData._id.toString());
                            variantData.in_cart = exist;
                        } else {
                            variantData.in_cart = false;
                        }
                        let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                        if (wishlistData && wishlistData != null && wishlistData.variants.length > 0) {
                            let wishlistExist = wishlistData.variants.some((obj) => obj.variantId.toString() === variantData._id.toString());
                            variantData.in_wishlist = wishlistExist;
                        } else {
                            variantData.in_wishlist = false;
                        }
                        return responseManager.onSuccess('Product details...', variantData, res);
                    } else {
                        return responseManager.badrequest({ message: 'Invalid variant details...!' }, res);
                    }
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid variant or slug details...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        if (variantid && variantid.trim() != '' && mongoose.Types.ObjectId.isValid(variantid)) {
            let primary = mongoConnection.useDb(constants.DEFAULT_DB);
            if (req.country && req.country == 'IN') {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).populate([
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                ]).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                let sizedata = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id) }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                variantData.size = sizedata;
                if (from && from == 'mobile') {
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'INR', ismobileview: true, variant: new mongoose.Types.ObjectId(variantid) }).lean();
                    variantData.aplicablecoupon = couponData;
                } else {
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'INR', iswebview: true, variant: new mongoose.Types.ObjectId(variantid) }).lean();
                    variantData.aplicablecoupon = couponData;
                }
                let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, iscombo: true }).select('_id').lean();
                let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true }).populate([
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select:  bestsellarproductkey},
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                ]).sort({ orderCount: -1 }).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                variantData.topsellingcombo = sellingcombo;
                let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid) }).select('rating').lean();
                // let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                // let totalFourRating = allRating.filter(d => d.rating == 4).length;
                // let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                // let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                // let totalOneRating = allRating.filter(d => d.rating == 1).length;
                let totalRating = parseInt(allRating.length);
                // variantData.fiveRating = parseInt(totalFiveRating);
                // variantData.fourRating = parseInt(totalFourRating);
                // variantData.threeRating = parseInt(totalThreeRating);
                // variantData.twoRating = parseInt(totalTwoRating);
                // variantData.oneRating = parseInt(totalOneRating);
                variantData.totalRatings = parseInt(totalRating);
                variantData.in_cart = false;
                variantData.in_wishlist = false;
                return responseManager.onSuccess('Product details...', variantData, res);
            } else {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).populate([
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                ]).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                let sizedata = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id), internationalView: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                variantData.size = sizedata;
                if (from && from == 'mobile') {
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'USD', ismobileview: true, variant: new mongoose.Types.ObjectId(variantid) }).lean();
                    variantData.aplicablecoupon = couponData;
                } else {
                    let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'USD', iswebview: true, variant: new mongoose.Types.ObjectId(variantid) }).lean();
                    variantData.aplicablecoupon = couponData;
                }
                let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, iscombo: true }).select('_id').lean();
                let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true, internationalView: true }).populate([
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                ]).sort({ orderCount: -1 }).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                variantData.topsellingcombo = sellingcombo;
                let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid) }).select('rating').lean();
                // let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                // let totalFourRating = allRating.filter(d => d.rating == 4).length;
                // let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                // let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                // let totalOneRating = allRating.filter(d => d.rating == 1).length;
                let totalRating = parseInt(allRating.length);
                // variantData.fiveRating = parseInt(totalFiveRating);
                // variantData.fourRating = parseInt(totalFourRating);
                // variantData.threeRating = parseInt(totalThreeRating);
                // variantData.twoRating = parseInt(totalTwoRating);
                // variantData.oneRating = parseInt(totalOneRating);
                variantData.totalRatings = parseInt(totalRating);
                variantData.in_cart = false;
                variantData.in_wishlist = false;
                return responseManager.onSuccess('Product details...', variantData, res);
            }
        } else if (slug && slug.trim() != '' && slug != null && slug != undefined) {
            let primary = mongoConnection.useDb(constants.DEFAULT_DB);
            if (req.country && req.country == 'IN') {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: slug }).populate([
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                ]).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                if (variantData && variantData != null) {
                    let sizedata = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id) }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                    variantData.size = sizedata;
                    if (from && from == 'mobile') {
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'INR', ismobileview: true, variant: new mongoose.Types.ObjectId(variantData._id) }).lean();
                        variantData.aplicablecoupon = couponData;
                    } else {
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'INR', iswebview: true, variant: new mongoose.Types.ObjectId(variantData._id) }).lean();
                        variantData.aplicablecoupon = couponData;
                    }
                    let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, iscombo: true }).select('_id').lean();
                    let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true }).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey},
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                    ]).sort({ orderCount: -1 }).select('stock inr_price perpcs_inr_price inr_gross_amount perpcs_inr_grossamount discount_inr_per averageRating search_tag seo_title seo_description ad_message').lean();
                    variantData.topsellingcombo = sellingcombo;
                    let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantData._id) }).select('rating').lean();
                    // let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                    // let totalFourRating = allRating.filter(d => d.rating == 4).length;
                    // let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                    // let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                    // let totalOneRating = allRating.filter(d => d.rating == 1).length;
                    let totalRating = parseInt(allRating.length);
                    // variantData.fiveRating = parseInt(totalFiveRating);
                    // variantData.fourRating = parseInt(totalFourRating);
                    // variantData.threeRating = parseInt(totalThreeRating);
                    // variantData.twoRating = parseInt(totalTwoRating);
                    // variantData.oneRating = parseInt(totalOneRating);
                    variantData.totalRatings = parseInt(totalRating);
                    variantData.in_cart = false;
                    variantData.in_wishlist = false;
                    return responseManager.onSuccess('Product details...', variantData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid variant details...!' }, res);
                }
            } else {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ search_tag: slug }).populate([
                    { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: selectkey },
                    { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                ]).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                if (variantData && variantData != null) {
                    let sizedata = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(variantData.productId._id), internationalView: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id').lean();
                    variantData.size = sizedata;
                    if (from && from == 'mobile') {
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'USD', ismobileview: true, variant: new mongoose.Types.ObjectId(variantData._id) }).lean();
                        variantData.aplicablecoupon = couponData;
                    } else {
                        let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ currency: 'USD', iswebview: true, variant: new mongoose.Types.ObjectId(variantData._id) }).lean();
                        variantData.aplicablecoupon = couponData;
                    }
                    let comboproduct = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, iscombo: true }).select('_id').lean();
                    let sellingcombo = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: { $in: comboproduct }, status: true, internationalView: true }).populate([
                        { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: bestsellarproductkey },
                        { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name" }
                    ]).sort({ orderCount: -1 }).select('stock usd_price perpcs_usd_price usd_gross_amount perpcs_usd_grossamount discount_usd_per averageRating search_tag seo_title seo_description ad_message').lean();
                    variantData.topsellingcombo = sellingcombo;
                    let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantData._id) }).select('rating').lean();
                    // let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                    // let totalFourRating = allRating.filter(d => d.rating == 4).length;
                    // let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                    // let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                    // let totalOneRating = allRating.filter(d => d.rating == 1).length;
                    let totalRating = parseInt(allRating.length);
                    // variantData.fiveRating = parseInt(totalFiveRating);
                    // variantData.fourRating = parseInt(totalFourRating);
                    // variantData.threeRating = parseInt(totalThreeRating);
                    // variantData.twoRating = parseInt(totalTwoRating);
                    // variantData.oneRating = parseInt(totalOneRating);
                    variantData.totalRatings = parseInt(totalRating);
                    variantData.in_cart = false;
                    variantData.in_wishlist = false;
                    return responseManager.onSuccess('Product details...', variantData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid variant details...!' }, res);
                }
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid variant or slug details...!' }, res);
        }
    }
}