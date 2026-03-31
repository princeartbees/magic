const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const timecalculation = require('../../../utilities/timecalculation');
const async = require('async');
exports.orderReports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { startdate, enddate } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (startdate && startdate.trim() != '' && startdate != null && enddate && enddate.trim() != '' && enddate != null) {
                let start_date = startdate.split('-');
                let end_date = enddate.split('-');
                let startTimestamp = parseInt(new Date(start_date[2] + '-' + start_date[1] + '-' + start_date[0] + 'T00:00:00.000Z').getTime());
                let endTimestamp = parseInt(new Date(end_date[2] + '-' + end_date[1] + '-' + end_date[0] + 'T23:59:59.999Z').getTime());
                if (endTimestamp >= startTimestamp) {
                    let Difference_In_Time = parseInt(endTimestamp - startTimestamp);
                    let Difference_In_Days = parseInt(Math.round(Difference_In_Time / (1000 * 3600 * 24)));
                    let totalOrders = [];
                    let pendingOrders = [];
                    let deliveredOrders = [];
                    if (Difference_In_Days <= 7) {
                        let dates = await timecalculation.generateDateRange(startTimestamp, endTimestamp);
                        async.forEachSeries(dates, (date, next_date) => {
                            (async () => {
                                let totalOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let pendingOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let deliveredOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'delivered', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let totalOrderObj = {
                                    date: new Date(date.startTimestamp).toISOString().split('T')[0],
                                    count: parseInt(totalOrder)
                                };
                                let pendingOrderObj = {
                                    date: new Date(date.startTimestamp).toISOString().split('T')[0],
                                    count: parseInt(pendingOrder)
                                };
                                let deliveredOrderObj = {
                                    date: new Date(date.startTimestamp).toISOString().split('T')[0],
                                    count: parseInt(deliveredOrder)
                                };
                                totalOrders.push(totalOrderObj);
                                pendingOrders.push(pendingOrderObj);
                                deliveredOrders.push(deliveredOrderObj);
                                next_date();
                            })().catch((error) => {
                                return responseManager.onError(error, res);
                            })
                        }, () => {
                            let orderReports = {
                                totalOrders: totalOrders,
                                pendingOrders: pendingOrders,
                                deliveredOrders: deliveredOrders
                            };
                            return responseManager.onSuccess('Order reports...', orderReports, res);
                        })
                    } else if (Difference_In_Days > 7 && Difference_In_Days <= 20) {
                        let dates = await timecalculation.generateDateRangewith3daydifference(startTimestamp, endTimestamp);
                        let totalOrders = [];
                        let pendingOrders = [];
                        let deliveredOrders = [];
                        async.forEachSeries(dates, (date, next_date) => {
                            (async () => {
                                let totalOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let pendingOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let deliveredOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'delivered', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let totalOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(totalOrder)
                                };
                                let pendingOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(pendingOrder)
                                };
                                let deliveredOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(deliveredOrder)
                                };
                                totalOrders.push(totalOrderObj);
                                pendingOrders.push(pendingOrderObj);
                                deliveredOrders.push(deliveredOrderObj);
                                next_date();
                            })().catch((error) => {
                                return responseManager.onError(error, res);
                            })
                        }, () => {
                            let orderReports = {
                                totalOrders: totalOrders,
                                pendingOrders: pendingOrders,
                                deliveredOrders: deliveredOrders
                            };
                            return responseManager.onSuccess('Order reports...', orderReports, res);
                        });
                    } else if (Difference_In_Days > 21 && Difference_In_Days <= 31) {
                        let dates = await timecalculation.generateDatewith5daydifference(startTimestamp, endTimestamp);
                        let totalOrders = [];
                        let pendingOrders = [];
                        let deliveredOrders = [];
                        async.forEachSeries(dates, (date, next_date) => {
                            (async () => {
                                let totalOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let pendingOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let deliveredOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'delivered', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let totalOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(totalOrder)
                                };
                                let pendingOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(pendingOrder)
                                };
                                let deliveredOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(deliveredOrder)
                                };
                                totalOrders.push(totalOrderObj);
                                pendingOrders.push(pendingOrderObj);
                                deliveredOrders.push(deliveredOrderObj);
                                next_date();
                            })().catch((error) => {
                                return responseManager.onError(error, res);
                            })
                        }, () => {
                            let orderReports = {
                                totalOrders: totalOrders,
                                pendingOrders: pendingOrders,
                                deliveredOrders: deliveredOrders
                            };
                            return responseManager.onSuccess('Order reports...', orderReports, res);
                        });
                    } else {
                        let dates = await timecalculation.getMonthlyRanges(startTimestamp, endTimestamp);
                        let totalOrders = [];
                        let pendingOrders = [];
                        let deliveredOrders = [];
                        async.forEachSeries(dates, (date, next_date) => {
                            (async () => {
                                let totalOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let pendingOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let deliveredOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'delivered', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                let totalOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(totalOrder)
                                };
                                let pendingOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(pendingOrder)
                                };
                                let deliveredOrderObj = {
                                    date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                    count: parseInt(deliveredOrder)
                                };
                                totalOrders.push(totalOrderObj);
                                pendingOrders.push(pendingOrderObj);
                                deliveredOrders.push(deliveredOrderObj);
                                next_date();
                            })().catch((error) => {
                                return responseManager.onError(error, res);
                            })
                        }, () => {
                            let orderReports = {
                                totalOrders: totalOrders,
                                pendingOrders: pendingOrders,
                                deliveredOrders: deliveredOrders
                            };
                            return responseManager.onSuccess('Order reports...', orderReports, res);
                        });
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid date...!' }, res);
                }
            } else {
                let currentDate = new Date();
                let startTimestamp = parseInt(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1, 0, 0, 0, 0).getTime());
                let endTimestamp = parseInt(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59, 999).getTime());
                let dates = await timecalculation.generateDatewith5daydifference(startTimestamp, endTimestamp);
                let totalOrders = [];
                let pendingOrders = [];
                let deliveredOrders = [];
                async.forEachSeries(dates, (date, next_date) => {
                    (async () => {
                        let totalOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        let pendingOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        let deliveredOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'delivered', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        let totalOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(totalOrder)
                        };
                        let pendingOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(pendingOrder)
                        };
                        let deliveredOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(deliveredOrder)
                        };
                        totalOrders.push(totalOrderObj);
                        pendingOrders.push(pendingOrderObj);
                        deliveredOrders.push(deliveredOrderObj);
                        next_date();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    })
                }, () => {
                    let orderReports = {
                        totalOrders: totalOrders,
                        pendingOrders: pendingOrders,
                        deliveredOrders: deliveredOrders
                    };
                    return responseManager.onSuccess('Order reports...', orderReports, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}