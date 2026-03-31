const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productcouponModel = require('../../../models/productcoupon.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const sizeModel = require('../../../models/sizes.model');
exports.getonecouponCtrl = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let {couponid} = req.body;
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if(adminData && adminData != null && adminData.status === true){
            if(couponid && couponid != null && couponid.trim() != '' && mongoose.Types.ObjectId.isValid(couponid)){
                let couponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findById(couponid).lean();
                if(couponData && couponData != null){
                    let variantdetails = await primary.model(constants.MODELS.variant, variantModel).findById(couponData.variant).populate([
                        {path : 'productId', model : primary.model(constants.MODELS.product, productModel), select : 'en_product_name en_description bannerImage'},
                        {path : 'sizeId', model : primary.model(constants.MODELS.size, sizeModel), select : 'size_name'}
                    ]).select('-orderCount').lean();
                    couponData.variant = variantdetails;
                    return responseManager.onSuccess('Coupon data...',couponData, res);
                }else{
                    return responseManager.badrequest({message : 'Coupon not exist...!'}, res);
                }
            }else{
                return responseManager.badrequest({message : 'Invalid coupon id...!'}, res);
            }
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}