const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const variantModel = require('../../../models/variants.model');
const userModel = require('../../../models/users.model');
const async = require('async');
exports.cancelOrderlist = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search, currency, order_from } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            if (currency && currency.trim() != '' && (currency === 'INR' || currency === 'USD')) {
                filter.currency = currency;
            }
            if (order_from && order_from != 'All') {
                if (order_from === 'Mobile') {
                    filter.order_from = 'Mobile';
                } else if (order_from === 'Web') {
                    filter.order_from = 'Web';
                }
            }
            primary.model(constants.MODELS.order, orderModel).paginate({
                $or: [
                    { orderId: { '$regex': new RegExp(search, "i") } },
                    { financial_status: { '$regex': new RegExp(search, "i") } },
                    { payment_type: { '$regex': new RegExp(search, "i") } },
                ],
                ...filter,
                fullfill_status: 'cancelled'
            }, {
                page,
                limit: parseInt(limit),
                sort: { createdAt: -1 },
                lean: true
            }).then((cancelOrderData) => {
                async.forEachSeries(cancelOrderData.docs, (order, next_order) => {
                    (async () => {
                        if(order.cancelledBy && mongoose.Types.ObjectId.isValid(order.cancelledBy)){
                            let admindata = await primary.model(constants.MODELS.admin, adminModel).findById(order.cancelledBy).select('name').lean();
                            if(admindata && admindata != null){
                                admindata.type = 'admin'
                                order.cancelledBy = admindata;
                            }else{
                                let userData = await primary.model(constants.MODELS.users, userModel).findById(order.cancelledBy).select('fullname').lean();
                                userData.type = 'user'
                                order.cancelledBy = userData;
                            }
                        }
                        next_order();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Cancelled order list...', cancelOrderData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};