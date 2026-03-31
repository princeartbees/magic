const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const variantModel = require('../../../models/variants.model');
const couponModel = require('../../../models/coupons.model');
const productcouponModel = require('../../../models/productcoupon.model');
const async = require('async');
exports.rtoOrder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let {orderids} = req.body;
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if(adminData && adminData != null && adminData.status === true){
            async.forEachSeries(orderids,(order, next_order) => {
                (async () => {
                    let orderData = await primary.model(constants.MODELS.order, orderModel).findById(order._id).lean();
                    if(orderData && orderData != null){
                        if(orderData.fullfill_status === 'shipped'){
                            if(orderData.financial_status === 'cod'){
                                let obj = {
                                    fullfill_status : 'rto',
                                    rtoAt : new Date(),
                                    rtoAtTimestamp : Date.now(),
                                    rtoBy : new mongoose.Types.ObjectId(adminData._id)
                                };
                                await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id,obj);
                                if(orderData.use_coupon_code && orderData.use_coupon_code.trim() != ''){
                                    let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({coupon_code : orderData.use_coupon_code}).lean();
                                    await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, { usecouponcount: parseInt(parseInt(couponData.usecouponcount) - 1) });
                                }
                                async.forEachSeries(orderData.variants,(variant, next_variant) => {
                                    (async () => {
                                        if(variant.ps_code && variant.ps_code.trim() != ''){
                                            let pscouponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({coupon_code : variant.ps_code}).lean();
                                            await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(pscouponData._id, {usecouponcount : parseInt(parseInt(pscouponData.usecouponcount) - 1)});
                                        }
                                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).lean();
                                        if(variantData && variantData != null){
                                            let updatedStock = parseInt(variantData.stock + variant.quantity);
                                            let updatedorderCount = parseInt(variantData.orderCount - 1);
                                            let stockObj = {
                                                stock : updatedStock,
                                                orderCount : updatedorderCount
                                            };
                                            await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantData._id,stockObj);
                                            next_variant();
                                        }else{
                                            return responseManager.badrequest({message : 'Invalid variantid...!'}, res);
                                        }
                                    })().catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                },() => {
                                    next_order();
                                });
                            }else if(orderData.financial_status === 'paid'){
                                let Obj = {
                                    fullfill_status : 'rto',
                                    financial_status : 'refund',
                                    rtoAt : new Date(),
                                    rtoAtTimestamp : Date.now(),
                                    rtoBy : new mongoose.Types.ObjectId(adminData._id)
                                };
                                let update = await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id,Obj);
                                if(orderData.use_coupon_code && orderData.use_coupon_code.trim() != ''){
                                    let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({coupon_code : orderData.use_coupon_code}).lean();
                                    await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, { usecouponcount: parseInt(parseInt(couponData.usecouponcount) - 1) });
                                }
                                async.forEachSeries(orderData.variants,(variant, next_variant) => {
                                    (async () => {
                                        if(variant.ps_code && variant.ps_code.trim() != ''){
                                            let pscouponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({coupon_code : variant.ps_code}).lean();
                                            await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(pscouponData._id, {usecouponcount : parseInt(parseInt(pscouponData.usecouponcount) - 1)});
                                        }
                                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).lean();
                                        if(variantData && variantData != null){
                                            let updatedStock = parseInt(variantData.stock + variant.quantity);
                                            let updatedorderCount = parseInt(variantData.orderCount - 1);
                                            let stockObj = {
                                                stock : updatedStock,
                                                orderCount : updatedorderCount
                                            };
                                            let updateVariantStockData = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantData._id,stockObj);
                                            next_variant();
                                        }else{
                                            return responseManager.badrequest({message : 'Invalid variantid...!'}, res);
                                        }
                                    })().catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                },() => {
                                    next_order();
                                });
                            }
                        }else if(orderData.fullfill_status === 'pending'){
                            return responseManager.badrequest({message : 'Order is pending...!'}, res);
                        }else if(orderData.fullfill_status === 'ready_to_ship'){
                            return responseManager.badrequest({message : 'Order is ready to ship...!'}, res);
                        }else if(orderData.fullfill_status === 'delivered'){
                            return responseManager.badrequest({message : 'Order is deliverd...!'}, res);
                        }else if(orderData.fullfill_status === 'cancelled'){
                            return responseManager.badrequest({message : 'Order is cancelled...!'}, res);
                        }else if(orderData.fullfill_status === 'rto'){
                            return responseManager.badrequest({message : 'Order is already in rto...!'}, res);
                        }
                    }else{
                        return responseManager.badrequest({message : 'Invalid orderid...!'}, res);
                    }
                })().catch((error) => {
                    return responseManager.onError(error, res);
                });
            },() => {
                return responseManager.onSuccess('All order shift in rto successfully...',1,res);
            });
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}