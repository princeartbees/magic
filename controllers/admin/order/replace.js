const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const helper = require('../../../utilities/helper');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const replaceModel = require('../../../models/replace.model');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const sizeModel = require('../../../models/sizes.model');
const productcouponModel = require('../../../models/productcoupon.model');
const async = require('async');
function addWorkingDays(orderAt_timestamp) {
    let deliverAt = new Date(orderAt_timestamp);
    let count = 1;
    while (count < 7) {
        if ((deliverAt.getDay() == 0 || deliverAt.getDay() == 6)) {
            deliverAt.setDate(deliverAt.getDate() + 1);
            continue;
        }
        deliverAt.setDate(deliverAt.getDate() + 1);
        count++;
    }
    let deliver_timestamp = deliverAt.getTime();
    return { deliverAt, deliver_timestamp };
}
exports.withpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { page, limit, search, order_from } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let replaceData = await primary.model(constants.MODELS.replaceorders, replaceModel).find({ replace_status: 'inprocess' }).populate({ path: 'orderid', model: primary.model(constants.MODELS.order, orderModel), select: '-__v' }).sort({ createdAt: -1 }).lean();
            // if (search && search.trim() != '' && search != null) {
                let finalArray = [];
                async.forEachSeries(replaceData, (order, next_order) => {
                    if (search && search.trim() != '' && order.orderid.orderId.includes(search)) {
                        if (order_from && order_from.trim() != '' && order_from != null && order_from != undefined && order_from == order.orderid.order_from) {
                            finalArray.push(order);
                        }
                    } else if(order_from && order_from.trim() != '' && order_from != null && order_from != undefined && order_from == order.orderid.order_from){
                        finalArray.push(order);
                    }else{
                        finalArray.push(order);
                    }
                    next_order();
                }, () => {
                    let obj = {
                        docs: finalArray.slice((page - 1) * limit, page * limit),
                        totalDocs: parseInt(finalArray.length),
                        limit: parseInt(limit),
                        totalPages: parseInt(parseInt(finalArray.length) / limit),
                        page: parseInt(page),
                        pagingCounter: parseInt(page),
                        hasPrevPage: (page > 1) ? true : false,
                        hasNextPage: (page < parseInt(parseInt(finalArray.length) / limit)) ? true : false,
                        prevPage: (page > 1) ? (page - 1) : null,
                        nextPage: (page < parseInt(parseInt(finalArray.length) / limit)) ? (page + 1) : null
                    };
                    return responseManager.onSuccess('Replace order list...', obj, res);
                });
            // } else {
            //     let obj = {
            //         docs: replaceData.slice((page - 1) * limit, page * limit),
            //         totalDocs: parseInt(replaceData.length),
            //         limit: parseInt(limit),
            //         totalPages: parseInt(parseInt(replaceData.length) / limit),
            //         page: parseInt(page),
            //         pagingCounter: parseInt(page),
            //         hasPrevPage: (page > 1) ? true : false,
            //         hasNextPage: (page < parseInt(parseInt(replaceData.length) / limit)) ? true : false,
            //         prevPage: (page > 1) ? (page - 1) : null,
            //         nextPage: (page < parseInt(parseInt(replaceData.length) / limit)) ? (page + 1) : null
            //     };
            //     return responseManager.onSuccess('Replace order list...', obj, res);
            // };
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.withoutpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let replaceData = await primary.model(constants.MODELS.replaceorders, replaceModel).find({ replace_status: 'inprocess' }).populate({ path: 'orderid', model: primary.model(constants.MODELS.order, orderModel), select: '-__v' }).sort({ createdAt: -1 }).lean();
            return responseManager.onSuccess('Replace order list...', replaceData, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.getoneReplaceorder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { replaceid } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (replaceid && replaceid.trim() != '' && replaceid != null && mongoose.Types.ObjectId.isValid(replaceid)) {
                let replaceData = await primary.model(constants.MODELS.replaceorders, replaceModel).findById(replaceid).populate([
                    { path: 'orderid', model: primary.model(constants.MODELS.order, orderModel), select: '-__v' },
                    { path: 'createdBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                ]).lean();
                async.forEachSeries(replaceData.orderid.variants, (variant, next_variant) => {
                    (async () => {
                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate([
                            { path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name bannerImage mobile_banner' },
                            { path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }
                        ]).lean();
                        variant.variantId = variantData;
                        next_variant();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Replace order details...', replaceData, res);
                });
            } else {
                return responseManager.badrequest({ message: 'Invalid replace order id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.createorder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { replaceid } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (replaceid && replaceid.trim() != '' && replaceid != null && mongoose.Types.ObjectId.isValid(replaceid)) {
                let replaceData = await primary.model(constants.MODELS.replaceorders, replaceModel).findById(replaceid).lean();
                if (replaceData && replaceData != null) {
                    let orderData = await primary.model(constants.MODELS.order, orderModel).findById(replaceData.orderid).lean();
                    let stockflag = 0;
                    async.forEachSeries(orderData.variants, (item, next_item) => {
                        (async () => {
                            let variantDetails = await primary.model(constants.MODELS.variant, variantModel).findById(item.variantId).lean();
                            if (variantDetails.stock < item.quantity) {
                                stockflag = 1;
                            }
                            next_item();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, async () => {
                        if (stockflag == 0) {
                            let orderNo = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments());
                            let orderAt_timestamp = parseInt(Date.now() + 19800000);
                            let { deliverAt, deliver_timestamp } = addWorkingDays(orderAt_timestamp);
                            let orderId = helper.generateOrderId(orderNo + 1);
                            let neworderObj = {
                                orderId: orderId,
                                currency: orderData.currency,
                                variants: orderData.variants,
                                addressId: orderData.addressId,
                                fullfill_status: 'pending',
                                financial_status: orderData.financial_status,
                                paymentId: orderData.paymentId,
                                payment_type: orderData.payment_type,
                                total_quantity: orderData.total_quantity,
                                total_price: orderData.total_price,
                                // total_sgst: orderData.total_sgst,
                                // total_cgst: orderData.total_cgst,
                                // total_gst: orderData.total_gst,
                                total_gross_amount: orderData.total_gross_amount,
                                total_discount_amount: orderData.total_discount_amount,
                                total_pscoupon_discount: orderData.total_pscoupon_discount,
                                // total_price_withtax: orderData.total_price_withtax,
                                use_coupon_code: orderData.use_coupon_code,
                                coupon_discount: orderData.coupon_discount,
                                total_gst: orderData.total_gst,
                                total_pay: orderData.total_pay,
                                order_from: orderData.order_from,
                                is_download: false,
                                orderAt: new Date(),
                                orderAtTimestamp: parseInt(Date.now() + 19800000),
                                deliverAt: deliverAt,
                                deliverAtTimestamp: deliver_timestamp,
                                status: true,
                                createBy: orderData.createBy,
                                replaceBy: new mongoose.Types.ObjectId(adminData._id),
                                replaceorder: true,
                                replaceorderid: new mongoose.Types.ObjectId(replaceData.orderid)
                            };
                            async.forEachSeries(orderData.variants, (variant, next_variant) => {
                                (async () => {
                                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).lean();
                                    let updatedstock = parseInt(variantData.stock - variant.quantity);
                                    await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantData._id, { stock: updatedstock });
                                    next_variant();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, async () => {
                                let newOrder = await primary.model(constants.MODELS.order, orderModel).create(neworderObj);
                                await primary.model(constants.MODELS.replaceorders, replaceModel).findByIdAndUpdate(replaceid, { replace_status: 'accept' });
                                await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(replaceData.orderid, { fullfill_status: 'replaceaccept', newreplaceorder: orderId, newreplaceorderid: newOrder._id });
                                return responseManager.onSuccess('Replace order create successfully...', newOrder, res);
                            });
                        } else {
                            return responseManager.badrequest({ message: 'Variant quantity is out of stock...!' }, res);
                        }
                    });
                } else {
                    return responseManager.badrequest({ message: 'Invalid replace order id...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid replace order id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.rejectrequest = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { replaceid, reason } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (replaceid && replaceid.trim() != '' && replaceid != null && mongoose.Types.ObjectId.isValid(replaceid)) {
                if (reason && reason.trim() != '' && reason != null) {
                    let replaceData = await primary.model(constants.MODELS.replaceorders, replaceModel).findById(replaceid).lean();
                    if (replaceData && replaceData != null) {
                        let replaceobj = {
                            fullfill_status: 'replacerejected',
                            rejectedreason: reason
                        };
                        await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(replaceData.orderid, replaceobj);
                        await primary.model(constants.MODELS.replaceorders, replaceModel).findByIdAndUpdate(replaceid, { replace_status: 'rejected' });
                        return responseManager.onSuccess('Replace request rejected...', 1, res);
                    } else {
                        return responseManager.badrequest({ message: 'Invalid replaceid...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid reason...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid replaceid...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}