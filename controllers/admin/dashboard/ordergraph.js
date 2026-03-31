const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const planModel = require('../../../models/plan.model');
const timecalculationhelper = require('../../../utilities/timecalculation')
const async = require('async');
exports.dashboardordergraph = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            const { startDate, endDate } = req.body;
            if (startDate && startDate != null && startDate.trim() != '' && endDate && endDate != null && endDate.trim() != '') {
                const start_date = startDate.split('-');
                const end_date = endDate.split('-');
                const startDateTimestamp = parseInt(new Date(start_date[2] + '-' + start_date[1] + '-' + start_date[0] + 'T00:00:00.000Z').getTime());
                const endDateTimestamp = parseInt(new Date(end_date[2] + '-' + end_date[1] + '-' + end_date[0] + 'T23:59:59.999Z').getTime());
                if (startDateTimestamp && !(isNaN(startDateTimestamp)) && endDateTimestamp && !(isNaN(endDateTimestamp))) {
                    if (endDateTimestamp >= startDateTimestamp) {
                        let Difference_In_Time = parseInt(endDateTimestamp - startDateTimestamp);
                        let Difference_In_Days = parseInt(Math.round(Difference_In_Time / (1000 * 3600 * 24)));
                        let totalorders = [];
                        let totalINRorders = [];
                        let totalUSDorders = [];
                        let pendingOrder = [];
                        let pendingINROrder = [];
                        let pendingUSDOrder = [];
                        let deliveredOrder = [];
                        let deliveredINROrder = [];
                        let deliveredUSDOrder = [];
                        let subscriptionOrder = [];
                        let subscriptionINROrder = [];
                        let subscriptionUSDOrder = [];
                        if (Difference_In_Days <= 7) {
                            let dates = await timecalculationhelper.generateDateRange(startDateTimestamp, endDateTimestamp);
                            async.forEachSeries(dates, (date, next_date) => {
                                (async () => {
                                    const totalOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const totalINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const totalUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionINROrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionUSDOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    let totalOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalOrderCount)
                                    };
                                    let totalINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalINROrderCount)
                                    };
                                    let totalUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalUSDOrderCount)
                                    };
                                    let pendingOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingOrderCount)
                                    };
                                    let pendingINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingINROrderCount)
                                    };
                                    let pendingUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingUSDOrderCount)
                                    };
                                    let deliveredOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredOrderCount)
                                    };
                                    let deliveredINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredINROrderCount)
                                    };
                                    let deliveredUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredUSDOrderCount)
                                    };
                                    let subscriptionOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionOrderCount)
                                    };
                                    let subscriptionINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionINROrderCount)
                                    };
                                    let subscriptionUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionUSDOrderCount)
                                    };
                                    totalorders.push(totalOrderObj);
                                    totalINRorders.push(totalINROrderObj);
                                    totalUSDorders.push(totalUSDOrderObj);
                                    pendingOrder.push(pendingOrderObj);
                                    pendingINROrder.push(pendingINROrderObj);
                                    pendingUSDOrder.push(pendingUSDOrderObj);
                                    deliveredOrder.push(deliveredOrderObj);
                                    deliveredINROrder.push(deliveredINROrderObj);
                                    deliveredUSDOrder.push(deliveredUSDOrderObj);
                                    subscriptionOrder.push(subscriptionOrderObj);
                                    subscriptionINROrder.push(subscriptionINROrderObj);
                                    subscriptionUSDOrder.push(subscriptionUSDOrderObj);
                                    next_date();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let data = {
                                    totalordersReports: totalorders,
                                    totalINRordersReports: totalINRorders,
                                    totalUSDordersReports: totalUSDorders,
                                    pendingOrderReports: pendingOrder,
                                    pendingINROrderReports: pendingINROrder,
                                    pendingUSDOrderReports: pendingUSDOrder,
                                    deliveredOrderReports: deliveredOrder,
                                    deliveredINROrderReports: deliveredINROrder,
                                    deliveredUSDOrderReports: deliveredUSDOrder,
                                    subscriptionOrderReports: subscriptionOrder,
                                    subscriptionINROrderReports: subscriptionINROrder,
                                    subscriptionUSDOrderReports: subscriptionUSDOrder
                                };
                                return responseManager.onSuccess('Order reports...!', data, res);
                            });
                        } else if (Difference_In_Days > 7 && Difference_In_Days <= 20) {
                            let dates = await timecalculationhelper.generateDateRangewithdifferenceof3days(startDateTimestamp, endDateTimestamp);
                            async.forEachSeries(dates, (date, next_date) => {
                                (async () => {
                                    const totalOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const totalINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const totalUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionINROrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionUSDOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    let totalOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalOrderCount)
                                    };
                                    let totalINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalINROrderCount)
                                    };
                                    let totalUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalUSDOrderCount)
                                    };
                                    let pendingOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingOrderCount)
                                    };
                                    let pendingINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingINROrderCount)
                                    };
                                    let pendingUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingUSDOrderCount)
                                    };
                                    let deliveredOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredOrderCount)
                                    };
                                    let deliveredINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredINROrderCount)
                                    };
                                    let deliveredUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredUSDOrderCount)
                                    };
                                    let subscriptionOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionOrderCount)
                                    };
                                    let subscriptionINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionINROrderCount)
                                    };
                                    let subscriptionUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionUSDOrderCount)
                                    };
                                    totalorders.push(totalOrderObj);
                                    totalINRorders.push(totalINROrderObj);
                                    totalUSDorders.push(totalUSDOrderObj);
                                    pendingOrder.push(pendingOrderObj);
                                    pendingINROrder.push(pendingINROrderObj);
                                    pendingUSDOrder.push(pendingUSDOrderObj);
                                    deliveredOrder.push(deliveredOrderObj);
                                    deliveredINROrder.push(deliveredINROrderObj);
                                    deliveredUSDOrder.push(deliveredUSDOrderObj);
                                    subscriptionOrder.push(subscriptionOrderObj);
                                    subscriptionINROrder.push(subscriptionINROrderObj);
                                    subscriptionUSDOrder.push(subscriptionUSDOrderObj);
                                    next_date();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let data = {
                                    totalordersReports: totalorders,
                                    totalINRordersReports: totalINRorders,
                                    totalUSDordersReports: totalUSDorders,
                                    pendingOrderReports: pendingOrder,
                                    pendingINROrderReports: pendingINROrder,
                                    pendingUSDOrderReports: pendingUSDOrder,
                                    deliveredOrderReports: deliveredOrder,
                                    deliveredINROrderReports: deliveredINROrder,
                                    deliveredUSDOrderReports: deliveredUSDOrder,
                                    subscriptionOrderReports: subscriptionOrder,
                                    subscriptionINROrderReports: subscriptionINROrder,
                                    subscriptionUSDOrderReports: subscriptionUSDOrder
                                };
                                return responseManager.onSuccess('Order reports...!', data, res);
                            });
                        } else if (Difference_In_Days > 20 && Difference_In_Days <= 31) {
                            let dates = await timecalculationhelper.generateDateRangewithdifferenceof5days(startDateTimestamp, endDateTimestamp);
                            async.forEachSeries(dates, (date, next_date) => {
                                (async () => {
                                    const totalOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const totalINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const totalUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionINROrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionUSDOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    let totalOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalOrderCount)
                                    };
                                    let totalINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalINROrderCount)
                                    };
                                    let totalUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalUSDOrderCount)
                                    };
                                    let pendingOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingOrderCount)
                                    };
                                    let pendingINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingINROrderCount)
                                    };
                                    let pendingUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingUSDOrderCount)
                                    };
                                    let deliveredOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredOrderCount)
                                    };
                                    let deliveredINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredINROrderCount)
                                    };
                                    let deliveredUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredUSDOrderCount)
                                    };
                                    let subscriptionOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionOrderCount)
                                    };
                                    let subscriptionINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionINROrderCount)
                                    };
                                    let subscriptionUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionUSDOrderCount)
                                    };
                                    totalorders.push(totalOrderObj);
                                    totalINRorders.push(totalINROrderObj);
                                    totalUSDorders.push(totalUSDOrderObj);
                                    pendingOrder.push(pendingOrderObj);
                                    pendingINROrder.push(pendingINROrderObj);
                                    pendingUSDOrder.push(pendingUSDOrderObj);
                                    deliveredOrder.push(deliveredOrderObj);
                                    deliveredINROrder.push(deliveredINROrderObj);
                                    deliveredUSDOrder.push(deliveredUSDOrderObj);
                                    subscriptionOrder.push(subscriptionOrderObj);
                                    subscriptionINROrder.push(subscriptionINROrderObj);
                                    subscriptionUSDOrder.push(subscriptionUSDOrderObj);
                                    next_date();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let data = {
                                    totalordersReports: totalorders,
                                    totalINRordersReports: totalINRorders,
                                    totalUSDordersReports: totalUSDorders,
                                    pendingOrderReports: pendingOrder,
                                    pendingINROrderReports: pendingINROrder,
                                    pendingUSDOrderReports: pendingUSDOrder,
                                    deliveredOrderReports: deliveredOrder,
                                    deliveredINROrderReports: deliveredINROrder,
                                    deliveredUSDOrderReports: deliveredUSDOrder,
                                    subscriptionOrderReports: subscriptionOrder,
                                    subscriptionINROrderReports: subscriptionINROrder,
                                    subscriptionUSDOrderReports: subscriptionUSDOrder
                                };
                                return responseManager.onSuccess('Order reports...!', data, res);
                            });
                        } else {
                            let dates = await timecalculationhelper.getMonthlyRanges(startDateTimestamp, endDateTimestamp);
                            async.forEachSeries(dates, (date, next_date) => {
                                (async () => {
                                    const totalOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const totalINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const totalUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const pendingUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const deliveredUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionINROrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    const subscriptionUSDOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                                    let totalOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalOrderCount)
                                    };
                                    let totalINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalINROrderCount)
                                    };
                                    let totalUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(totalUSDOrderCount)
                                    };
                                    let pendingOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingOrderCount)
                                    };
                                    let pendingINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingINROrderCount)
                                    };
                                    let pendingUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(pendingUSDOrderCount)
                                    };
                                    let deliveredOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredOrderCount)
                                    };
                                    let deliveredINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredINROrderCount)
                                    };
                                    let deliveredUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(deliveredUSDOrderCount)
                                    };
                                    let subscriptionOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionOrderCount)
                                    };
                                    let subscriptionINROrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionINROrderCount)
                                    };
                                    let subscriptionUSDOrderObj = {
                                        date: new Date(date.endTimestamp).toISOString().split('T')[0],
                                        count: parseInt(subscriptionUSDOrderCount)
                                    };
                                    totalorders.push(totalOrderObj);
                                    totalINRorders.push(totalINROrderObj);
                                    totalUSDorders.push(totalUSDOrderObj);
                                    pendingOrder.push(pendingOrderObj);
                                    pendingINROrder.push(pendingINROrderObj);
                                    pendingUSDOrder.push(pendingUSDOrderObj);
                                    deliveredOrder.push(deliveredOrderObj);
                                    deliveredINROrder.push(deliveredINROrderObj);
                                    deliveredUSDOrder.push(deliveredUSDOrderObj);
                                    subscriptionOrder.push(subscriptionOrderObj);
                                    subscriptionINROrder.push(subscriptionINROrderObj);
                                    subscriptionUSDOrder.push(subscriptionUSDOrderObj);
                                    next_date();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let data = {
                                    totalordersReports: totalorders,
                                    totalINRordersReports: totalINRorders,
                                    totalUSDordersReports: totalUSDorders,
                                    pendingOrderReports: pendingOrder,
                                    pendingINROrderReports: pendingINROrder,
                                    pendingUSDOrderReports: pendingUSDOrder,
                                    deliveredOrderReports: deliveredOrder,
                                    deliveredINROrderReports: deliveredINROrder,
                                    deliveredUSDOrderReports: deliveredUSDOrder,
                                    subscriptionOrderReports: subscriptionOrder,
                                    subscriptionINROrderReports: subscriptionINROrder,
                                    subscriptionUSDOrderReports: subscriptionUSDOrder
                                };
                                return responseManager.onSuccess('Order reports...!', data, res);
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
                let startdate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1, 0, 0, 0, 0);
                let startTimestamp = parseInt(startdate.getTime());
                let enddate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59, 999);
                let endTimestamp = parseInt(enddate.getTime());
                let dates = await timecalculationhelper.generateDateRangewithdifferenceof5days(startTimestamp, endTimestamp);
                let totalorders = [];
                let totalINRorders = [];
                let totalUSDorders = [];
                let pendingOrder = [];
                let pendingINROrder = [];
                let pendingUSDOrder = [];
                let deliveredOrder = [];
                let deliveredINROrder = [];
                let deliveredUSDOrder = [];
                let subscriptionOrder = [];
                let subscriptionINROrder = [];
                let subscriptionUSDOrder = [];
                async.forEachSeries(dates, (date, next_date) => {
                    (async () => {
                        const totalOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const totalINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const totalUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: { $in: ['pending', 'ready_to_ship'] }, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const pendingOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const pendingINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const pendingUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const deliveredOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const deliveredINROrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const deliveredUSDOrderCount = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const subscriptionOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const subscriptionINROrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'INR', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        const subscriptionUSDOrderCount = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({ currency: 'USD', $and: [{ orderAtTimestamp: { $gte: date.startTimestamp } }, { orderAtTimestamp: { $lte: date.endTimestamp } }] }));
                        let totalOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(totalOrderCount)
                        };
                        let totalINROrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(totalINROrderCount)
                        };
                        let totalUSDOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(totalUSDOrderCount)
                        };
                        let pendingOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(pendingOrderCount)
                        };
                        let pendingINROrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(pendingINROrderCount)
                        };
                        let pendingUSDOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(pendingUSDOrderCount)
                        };
                        let deliveredOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(deliveredOrderCount)
                        };
                        let deliveredINROrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(deliveredINROrderCount)
                        };
                        let deliveredUSDOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(deliveredUSDOrderCount)
                        };
                        let subscriptionOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(subscriptionOrderCount)
                        };
                        let subscriptionINROrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(subscriptionINROrderCount)
                        };
                        let subscriptionUSDOrderObj = {
                            date: new Date(date.endTimestamp).toISOString().split('T')[0],
                            count: parseInt(subscriptionUSDOrderCount)
                        };
                        totalorders.push(totalOrderObj);
                        totalINRorders.push(totalINROrderObj);
                        totalUSDorders.push(totalUSDOrderObj);
                        pendingOrder.push(pendingOrderObj);
                        pendingINROrder.push(pendingINROrderObj);
                        pendingUSDOrder.push(pendingUSDOrderObj);
                        deliveredOrder.push(deliveredOrderObj);
                        deliveredINROrder.push(deliveredINROrderObj);
                        deliveredUSDOrder.push(deliveredUSDOrderObj);
                        subscriptionOrder.push(subscriptionOrderObj);
                        subscriptionINROrder.push(subscriptionINROrderObj);
                        subscriptionUSDOrder.push(subscriptionUSDOrderObj);
                        next_date();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    let data = {
                        totalordersReports: totalorders,
                        totalINRordersReports: totalINRorders,
                        totalUSDordersReports: totalUSDorders,
                        pendingOrderReports: pendingOrder,
                        pendingINROrderReports: pendingINROrder,
                        pendingUSDOrderReports: pendingUSDOrder,
                        deliveredOrderReports: deliveredOrder,
                        deliveredINROrderReports: deliveredINROrder,
                        deliveredUSDOrderReports: deliveredUSDOrder,
                        subscriptionOrderReports: subscriptionOrder,
                        subscriptionINROrderReports: subscriptionINROrder,
                        subscriptionUSDOrderReports: subscriptionUSDOrder
                    };
                    return responseManager.onSuccess('Order reports...!', data, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};