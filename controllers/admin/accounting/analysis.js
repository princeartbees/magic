const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const planModel = require('../../../models/plan.model');
const timecalculationhelper = require('../../../utilities/timecalculation');
const async = require('async');
exports.analysis = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { startDate, endDate, currency } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            if (currency && currency.trim() != '' && (currency === 'INR' || currency === 'USD')) {
                filter.currency = currency;
            }
            if (startDate && startDate != null && startDate.trim() != '' && endDate && endDate != null && endDate.trim() != '') {
                const start_date = startDate.split('-');
                const end_date = endDate.split('-');
                const startDateTimestamp = parseInt(new Date(start_date[2] + '-' + start_date[1] + '-' + start_date[0] + 'T00:00:00.000Z').getTime());
                const endDateTimestamp = parseInt(new Date(end_date[2] + '-' + end_date[1] + '-' + end_date[0] + 'T23:59:59.999Z').getTime());
                if (startDateTimestamp && !(isNaN(startDateTimestamp)) && endDateTimestamp && !(isNaN(endDateTimestamp))) {
                    if (endDateTimestamp >= startDateTimestamp) {
                        let Difference_In_Time = parseInt(endDateTimestamp - startDateTimestamp);
                        let Difference_In_Days = parseInt(Math.round(Difference_In_Time / (1000 * 3600 * 24)));
                        let orderEarning = [];
                        let subscriptionEarning = [];
                        if (Difference_In_Days <= 7) {
                            let dates = await timecalculationhelper.generateDateRange(startDateTimestamp, endDateTimestamp);
                            async.forEachSeries(dates, (date, next_date) => {
                                (async () => {
                                    const totalOrderEarningObj = await primary.model(constants.MODELS.order, orderModel).aggregate([
                                        {
                                            $match: {
                                                fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                                                replaceorder: false,
                                                $and: [
                                                    { orderAtTimestamp: { $gte: date.startTimestamp } },
                                                    { orderAtTimestamp: { $lte: date.endTimestamp } }
                                                ],
                                                ...filter
                                            }
                                        },
                                        {
                                            $group: {
                                                _id: null,
                                                orderEarning: {
                                                    $sum: '$total_pay'
                                                }
                                            }
                                        }
                                    ]);
                                    const totalSubscriptionEarningObj = await primary.model(constants.MODELS.plans, planModel).aggregate([
                                        {
                                            $match: {
                                                $and: [
                                                    { orderAtTimestamp: { $gte: date.startTimestamp } },
                                                    { orderAtTimestamp: { $lte: date.endTimestamp } }
                                                ],
                                                ...filter
                                            }
                                        },
                                        {
                                            $group: {
                                                _id: null,
                                                subscriptionEarning: {
                                                    $sum: '$paidamount'
                                                }
                                            }
                                        }
                                    ]);
                                    let orderEarningObj = {};
                                    let subscriptionEarningObj = {};
                                    if (totalOrderEarningObj && totalOrderEarningObj.length > 0 && totalOrderEarningObj[0].orderEarning) {
                                        orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        orderEarningObj.earning = parseFloat(parseFloat(totalOrderEarningObj[0].orderEarning).toFixed(2));
                                    } else {
                                        orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        orderEarningObj.earning = 0;
                                    }
                                    orderEarning.push(orderEarningObj);
                                    if (totalSubscriptionEarningObj && totalSubscriptionEarningObj.length > 0 && totalSubscriptionEarningObj[0].subscriptionEarning) {
                                        subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        subscriptionEarningObj.earning = parseFloat(parseFloat(totalSubscriptionEarningObj[0].subscriptionEarning).toFixed(2));
                                    } else {
                                        subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        subscriptionEarningObj.earning = 0;
                                    }
                                    subscriptionEarning.push(subscriptionEarningObj);
                                    next_date();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let data = {
                                    totalOrderEarning: orderEarning,
                                    totalSubscriptionEarning: subscriptionEarning
                                };
                                return responseManager.onSuccess('Earning details...!', data, res);
                            });
                        } else if (Difference_In_Days > 7 && Difference_In_Days <= 20) {
                            let dates = await timecalculationhelper.generateDateRangewithdifferenceof3days(startDateTimestamp, endDateTimestamp);
                            async.forEachSeries(dates, (date, next_date) => {
                                (async () => {
                                    const totalOrderEarningObj = await primary.model(constants.MODELS.order, orderModel).aggregate([
                                        {
                                            $match: {
                                                fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                                                replaceorder: false,
                                                $and: [
                                                    { orderAtTimestamp: { $gte: date.startTimestamp } },
                                                    { orderAtTimestamp: { $lte: date.endTimestamp } }
                                                ],
                                                ...filter
                                            }
                                        },
                                        {
                                            $group: {
                                                _id: null,
                                                orderEarning: {
                                                    $sum: '$total_pay'
                                                }
                                            }
                                        }
                                    ]);
                                    const totalSubscriptionEarningObj = await primary.model(constants.MODELS.plans, planModel).aggregate([
                                        {
                                            $match: {
                                                $and: [
                                                    { orderAtTimestamp: { $gte: date.startTimestamp } },
                                                    { orderAtTimestamp: { $lte: date.endTimestamp } }
                                                ],
                                                ...filter
                                            }
                                        },
                                        {
                                            $group: {
                                                _id: null,
                                                subscriptionEarning: {
                                                    $sum: '$paidamount'
                                                }
                                            }
                                        }
                                    ]);
                                    let orderEarningObj = {};
                                    let subscriptionEarningObj = {};
                                    if (totalOrderEarningObj && totalOrderEarningObj.length > 0 && totalOrderEarningObj[0].orderEarning) {
                                        orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        orderEarningObj.earning = parseFloat(parseFloat(totalOrderEarningObj[0].orderEarning).toFixed(2));
                                    } else {
                                        orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        orderEarningObj.earning = 0;
                                    }
                                    orderEarning.push(orderEarningObj);
                                    if (totalSubscriptionEarningObj && totalSubscriptionEarningObj.length > 0 && totalSubscriptionEarningObj[0].subscriptionEarning) {
                                        subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        subscriptionEarningObj.earning = parseFloat(parseFloat(totalSubscriptionEarningObj[0].subscriptionEarning).toFixed(2));
                                    } else {
                                        subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        subscriptionEarningObj.earning = 0;
                                    }
                                    subscriptionEarning.push(subscriptionEarningObj);
                                    next_date();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let data = {
                                    totalOrderEarning: orderEarning,
                                    totalSubscriptionEarning: subscriptionEarning
                                };
                                return responseManager.onSuccess('Earning details...!', data, res);
                            });
                        } else if (Difference_In_Days > 20 && Difference_In_Days <= 31) {
                            let dates = await timecalculationhelper.generateDateRangewithdifferenceof5days(startDateTimestamp, endDateTimestamp);
                            async.forEachSeries(dates, (date, next_date) => {
                                (async () => {
                                    const totalOrderEarningObj = await primary.model(constants.MODELS.order, orderModel).aggregate([
                                        {
                                            $match: {
                                                fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                                                replaceorder: false,
                                                $and: [
                                                    { orderAtTimestamp: { $gte: date.startTimestamp } },
                                                    { orderAtTimestamp: { $lte: date.endTimestamp } }
                                                ],
                                                ...filter
                                            }
                                        },
                                        {
                                            $group: {
                                                _id: null,
                                                orderEarning: {
                                                    $sum: '$total_pay'
                                                }
                                            }
                                        }
                                    ]);
                                    const totalSubscriptionEarningObj = await primary.model(constants.MODELS.plans, planModel).aggregate([
                                        {
                                            $match: {
                                                $and: [
                                                    { orderAtTimestamp: { $gte: date.startTimestamp } },
                                                    { orderAtTimestamp: { $lte: date.endTimestamp } }
                                                ],
                                                ...filter
                                            }
                                        },
                                        {
                                            $group: {
                                                _id: null,
                                                subscriptionEarning: {
                                                    $sum: '$paidamount'
                                                }
                                            }
                                        }
                                    ]);
                                    let orderEarningObj = {};
                                    let subscriptionEarningObj = {};
                                    if (totalOrderEarningObj && totalOrderEarningObj.length > 0 && totalOrderEarningObj[0].orderEarning) {
                                        orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        orderEarningObj.earning = parseFloat(parseFloat(totalOrderEarningObj[0].orderEarning).toFixed(2));
                                    } else {
                                        orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        orderEarningObj.earning = 0;
                                    }
                                    orderEarning.push(orderEarningObj);
                                    if (totalSubscriptionEarningObj && totalSubscriptionEarningObj.length > 0 && totalSubscriptionEarningObj[0].subscriptionEarning) {
                                        subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        subscriptionEarningObj.earning = parseFloat(parseFloat(totalSubscriptionEarningObj[0].subscriptionEarning).toFixed(2));
                                    } else {
                                        subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        subscriptionEarningObj.earning = 0;
                                    }
                                    subscriptionEarning.push(subscriptionEarningObj);
                                    next_date();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let data = {
                                    totalOrderEarning: orderEarning,
                                    totalSubscriptionEarning: subscriptionEarning
                                };
                                return responseManager.onSuccess('Earning details...!', data, res);
                            });
                        } else {
                            let dates = await timecalculationhelper.getMonthlyRanges(startDateTimestamp, endDateTimestamp);
                            async.forEachSeries(dates, (date, next_date) => {
                                (async () => {
                                    const totalOrderEarningObj = await primary.model(constants.MODELS.order, orderModel).aggregate([
                                        {
                                            $match: {
                                                fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                                                replaceorder: false,
                                                $and: [
                                                    { orderAtTimestamp: { $gte: date.startTimestamp } },
                                                    { orderAtTimestamp: { $lte: date.endTimestamp } }
                                                ],
                                                ...filter
                                            }
                                        },
                                        {
                                            $group: {
                                                _id: null,
                                                orderEarning: {
                                                    $sum: '$total_pay'
                                                }
                                            }
                                        }
                                    ]);
                                    const totalSubscriptionEarningObj = await primary.model(constants.MODELS.plans, planModel).aggregate([
                                        {
                                            $match: {
                                                $and: [
                                                    { orderAtTimestamp: { $gte: date.startTimestamp } },
                                                    { orderAtTimestamp: { $lte: date.endTimestamp } }
                                                ],
                                                ...filter
                                            }
                                        },
                                        {
                                            $group: {
                                                _id: null,
                                                subscriptionEarning: {
                                                    $sum: '$paidamount'
                                                }
                                            }
                                        }
                                    ]);
                                    let orderEarningObj = {};
                                    let subscriptionEarningObj = {};
                                    if (totalOrderEarningObj && totalOrderEarningObj.length > 0 && totalOrderEarningObj[0].orderEarning) {
                                        orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        orderEarningObj.earning = parseFloat(parseFloat(totalOrderEarningObj[0].orderEarning).toFixed(2));
                                    } else {
                                        orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        orderEarningObj.earning = 0;
                                    }
                                    orderEarning.push(orderEarningObj);
                                    if (totalSubscriptionEarningObj && totalSubscriptionEarningObj.length > 0 && totalSubscriptionEarningObj[0].subscriptionEarning) {
                                        subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        subscriptionEarningObj.earning = parseFloat(parseFloat(totalSubscriptionEarningObj[0].subscriptionEarning).toFixed(2));
                                    } else {
                                        subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                                        subscriptionEarningObj.earning = 0;
                                    }
                                    subscriptionEarning.push(subscriptionEarningObj);
                                    next_date();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let data = {
                                    totalOrderEarning: orderEarning,
                                    totalSubscriptionEarning: subscriptionEarning
                                };
                                return responseManager.onSuccess('Earning details...!', data, res);
                            });
                        }
                    } else {
                        return responseManager.badrequest({ message: 'End date must be greater then or equal to start date...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid start or end date...!' }, res);
                }
            } else {
                let currentDate = new Date();
                let startTimestamp = parseInt(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1, 0, 0, 0, 0).getTime());
                let endTimestamp = parseInt(new Date(currentDate.getFullYear(), parseInt(currentDate.getMonth() + 1), 0, 23, 59, 59, 999).getTime());
                let orderEarning = [];
                let subscriptionEarning = [];
                let dates = await timecalculationhelper.generateDateRangewithdifferenceof5days(startTimestamp, endTimestamp);
                async.forEachSeries(dates, (date, next_date) => {
                    (async () => {
                        const totalOrderEarningObj = await primary.model(constants.MODELS.order, orderModel).aggregate([
                            {
                                $match: {
                                    fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                                    replaceorder: false,
                                    $and: [
                                        { orderAtTimestamp: { $gte: date.startTimestamp } },
                                        { orderAtTimestamp: { $lte: date.endTimestamp } }
                                    ],
                                    ...filter
                                }
                            },
                            {
                                $group: {
                                    _id: null,
                                    orderEarning: {
                                        $sum: '$total_pay'
                                    }
                                }
                            }
                        ]);
                        const totalSubscriptionEarningObj = await primary.model(constants.MODELS.plans, planModel).aggregate([
                            {
                                $match: {
                                    $and: [
                                        { orderAtTimestamp: { $gte: date.startTimestamp } },
                                        { orderAtTimestamp: { $lte: date.endTimestamp } }
                                    ],
                                    ...filter
                                }
                            },
                            {
                                $group: {
                                    _id: null,
                                    subscriptionEarning: {
                                        $sum: '$paidamount'
                                    }
                                }
                            }
                        ]);
                        let orderEarningObj = {};
                        let subscriptionEarningObj = {};
                        if (totalOrderEarningObj && totalOrderEarningObj.length > 0 && totalOrderEarningObj[0].orderEarning) {
                            orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                            orderEarningObj.earning = parseFloat(parseFloat(totalOrderEarningObj[0].orderEarning).toFixed(2));
                        } else {
                            orderEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                            orderEarningObj.earning = 0;
                        }
                        orderEarning.push(orderEarningObj);
                        if (totalSubscriptionEarningObj && totalSubscriptionEarningObj.length > 0 && totalSubscriptionEarningObj[0].subscriptionEarning) {
                            subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                            subscriptionEarningObj.earning = parseFloat(parseFloat(totalSubscriptionEarningObj[0].subscriptionEarning).toFixed(2));
                        } else {
                            subscriptionEarningObj.date = new Date(date.endTimestamp).toISOString().split('T')[0];
                            subscriptionEarningObj.earning = 0;
                        }
                        subscriptionEarning.push(subscriptionEarningObj);
                        next_date();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    let data = {
                        totalOrderEarning: orderEarning,
                        totalSubscriptionEarning: subscriptionEarning
                    };
                    return responseManager.onSuccess('Earning details...!', data, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}