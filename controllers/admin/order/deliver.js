const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const async = require('async');
exports.deliverOrder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { orderids } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            async.forEachSeries(orderids, (order, next_order) => {
                (async () => {
                    let orderData = await primary.model(constants.MODELS.order, orderModel).findById(order._id).lean();
                    if (orderData && orderData != null) {
                        if (orderData.fullfill_status === 'shipped') {
                            if (orderData.financial_status === 'cod') {
                                let obj = {
                                    fullfill_status: 'delivered',
                                    financial_status: 'paid',
                                    deliverAt: new Date(),
                                    deliverAtTimestamp: Date.now(),
                                    deliverBy : new mongoose.Types.ObjectId(adminData._id)
                                };
                                let update = await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id, obj);
                            } else if (orderData.financial_status === 'paid') {
                                let Obj = {
                                    fullfill_status: 'delivered',
                                    deliverAt: new Date(),
                                    deliverAtTimestamp: Date.now(),
                                    deliverBy : new mongoose.Types.ObjectId(adminData._id)
                                };
                                let update = await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderData._id, Obj);
                            }
                            next_order();
                        } else if (orderData.fullfill_status === 'pending') {
                            return responseManager.badrequest({ message: 'Order is pending...!' }, res);
                        } else if (orderData.fullfill_status === 'ready_to_ship') {
                            return responseManager.badrequest({ message: 'Order is ready to ship...!' }, res);
                        } else if (orderData.fullfill_status === 'delivered') {
                            return responseManager.badrequest({ message: 'Order is already deliverd...!' }, res);
                        } else if (orderData.fullfill_status === 'cancelled') {
                            return responseManager.badrequest({ message: 'Order is cancelled...!' }, res);
                        } else if (orderData.fullfill_status === 'rto') {
                            return responseManager.badrequest({ message: 'Order in rto...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid orderid...!' }, res);
                    }
                })().catch((error) => {
                    return responseManager.onError(error, res);
                });
            }, () => {
                return responseManager.onSuccess('All order deliverd successfully...', 1, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}