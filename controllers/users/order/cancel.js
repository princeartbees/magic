const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const orderModel = require('../../../models/orders.model');
const productModel = require('../../../models/products.model');
const couponModel = require('../../../models/coupons.model');
const productcouponModel = require('../../../models/productcoupon.model');
const async = require('async');
exports.cancelOrder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { orderid, reason, message } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (reason && reason.trim() != '' && reason != null) {
                if (orderid && orderid != null && orderid.trim() != '' && mongoose.Types.ObjectId.isValid(orderid)) {
                    let orderData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).lean();
                    if (orderData && orderData != null) {
                        if (orderData.fullfill_status === 'pending') {
                            if (orderData.financial_status === 'paid') {
                                let obj = {
                                    fullfill_status: 'cancelled',
                                    financial_status: 'refund',
                                    cancelledAt: new Date(),
                                    cancelledAtTimestamp: Date.now(),
                                    cancelReason: reason.trim(),
                                    cancelmessage: (message && message.trim() != '') ? message : '',
                                    updateBy: new mongoose.Types.ObjectId(userData._id),
                                    cancelledBy: new mongoose.Types.ObjectId(userData._id)
                                };
                                let updateOrder = await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id, obj);
                                if (orderData.use_coupon_code && orderData.use_coupon_code.trim() != '') {
                                    let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({ coupon_code: orderData.use_coupon_code }).lean();
                                    await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, { usecouponcount: parseInt(parseInt(couponData.usecouponcount) - 1) });
                                }
                                async.forEachSeries(updateOrder.variants, (variant, next_variant) => {
                                    (async () => {
                                        if (variant.ps_code && variant.ps_code.trim() != '') {
                                            let pscouponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ coupon_code: variant.ps_code }).lean();
                                            await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(pscouponData._id, { usecouponcount: parseInt(parseInt(pscouponData.usecouponcount) - 1) });
                                        }
                                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).lean();
                                        let updatedStock = parseInt(variantData.stock + variant.quantity);
                                        let updatedorderCount = parseInt(variantData.orderCount - 1);
                                        let update = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantData._id, { stock: updatedStock, orderCount: updatedorderCount });
                                        next_variant();
                                    })().catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                }, () => {
                                    return responseManager.onSuccess('Your order has cancelled and your refund will be credited with in 7 days...', 1, res);
                                });
                            } else if (orderData.financial_status === 'cod') {
                                let obj = {
                                    fullfill_status: 'cancelled',
                                    cancelledAt: new Date(),
                                    cancelledAtTimestamp: Date.now(),
                                    cancelReason: reason.trim(),
                                    cancelmessage: (message && message.trim() != '') ? message : '',
                                    updateBy: new mongoose.Types.ObjectId(userData._id),
                                    cancelledBy: new mongoose.Types.ObjectId(userData._id)
                                };
                                let updateOrder = await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id, obj);
                                if (orderData.use_coupon_code && orderData.use_coupon_code.trim() != '') {
                                    let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({ coupon_code: orderData.use_coupon_code }).lean();
                                    await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, { usecouponcount: parseInt(parseInt(couponData.usecouponcount) - 1) });
                                }
                                async.forEachSeries(updateOrder.variants, (variant, next_variant) => {
                                    (async () => {
                                        if (variant.ps_code && variant.ps_code.trim() != '') {
                                            let pscouponData = await primary.model(constants.MODELS.productcoupons, productcouponModel).findOne({ coupon_code: variant.ps_code }).lean();
                                            await primary.model(constants.MODELS.productcoupons, productcouponModel).findByIdAndUpdate(pscouponData._id, { usecouponcount: parseInt(parseInt(pscouponData.usecouponcount) - 1) });
                                        }
                                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).lean();
                                        let updatedStock = parseInt(variantData.stock + variant.quantity);
                                        let updatedorderCount = parseInt(variantData.orderCount - 1);
                                        let update = await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantData._id, { stock: updatedStock, orderCount: updatedorderCount });
                                        next_variant();
                                    })().catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                }, () => {
                                    return responseManager.onSuccess('Order cancelled successfully...', 1, res);
                                });
                            }
                        } else if (orderData.fullfill_status === 'ready_to_ship') {
                            return responseManager.badrequest({ message: 'Order is ready_to_ship, you can not cancelled order...!' }, res);
                        } else if (orderData.fullfill_status === 'shipped') {
                            return responseManager.badrequest({ message: 'Order is shipped, you can not cancelled order...!' }, res);
                        } else if (orderData.fullfill_status === 'delivered') {
                            return responseManager.badrequest({ message: 'Order is deliverd, you can not cancelled order...!' }, res);
                        } else if (orderData.fullfill_status === 'rto') {
                            return responseManager.badrequest({ message: 'Order in rto, you can not cancelled order...!' }, res);
                        } else {
                            return responseManager.badrequest({ message: 'Order is already cancelled...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid orderid to cancel order...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid orderid to cancel order...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Please select reason for cancel order...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}