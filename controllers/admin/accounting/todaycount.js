const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const planModel = require('../../../models/plan.model');
const variantModel = require('../../../models/variants.model');
const expenseModel = require('../../../models/expense.model');
exports.todaytotal = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { currency } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            if (currency && currency.trim() != '' && (currency === 'INR' || currency === 'USD')) {
                filter.currency = currency;
                const currentDate = new Date();
                const startTimestamp = parseInt(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 0, 0, 0, 0).getTime());
                const endTimestamp = parseInt(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 23, 59, 59, 999).getTime());
                const todayOrderEarningObj = await primary.model(constants.MODELS.order, orderModel).aggregate([
                    {
                        $match: {
                            financial_status: 'paid',
                            replaceorder: false,
                            $or: [
                                {
                                    $and: [
                                        { orderAtTimestamp: { $gte: startTimestamp } },
                                        { orderAtTimestamp: { $lte: endTimestamp } }
                                    ]
                                },
                                {
                                    $and: [
                                        { deliverAtTimestamp: { $gte: startTimestamp } },
                                        { deliverAtTimestamp: { $lte: endTimestamp } }
                                    ]
                                }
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
                const todaySubscriptionEarningObj = await primary.model(constants.MODELS.plans, planModel).aggregate([
                    {
                        $match: {
                            $and: [
                                { orderAtTimestamp: { $gte: startTimestamp } },
                                { orderAtTimestamp: { $lte: endTimestamp } }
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
                const todayExpenseAmountObj = await primary.model(constants.MODELS.expenses, expenseModel).aggregate([
                    {
                        $match: {
                            $and: [
                                { timestamp: { $gte: startTimestamp } },
                                { timestamp: { $lte: endTimestamp } }
                            ]
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            todayTotalExpense: { $sum: '$amount' }
                        }
                    }
                ]);
                let totalStockObj = await primary.model(constants.MODELS.variant, variantModel).aggregate([
                    {
                        $match: {
                            status: true
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            totalStock: {
                                $sum: '$stock'
                            }
                        }
                    }
                ]);
                let totalPriceObj = [];
                if (currency && currency.trim() != '' && currency === 'INR') {
                    totalPriceObj = await primary.model(constants.MODELS.variant, variantModel).aggregate([
                        {
                            $match: {
                                status: true
                            }
                        },
                        {
                            $group: {
                                _id: null,
                                totalPrice: { $sum: { $multiply: ['$stock', '$inr_gross_amount'] } }
                            }
                        }
                    ]);
                } else if (currency && currency.trim() != '' && currency === 'USD') {
                    totalPriceObj = await primary.model(constants.MODELS.variant, variantModel).aggregate([
                        {
                            $match: {
                                status: true
                            }
                        },
                        {
                            $group: {
                                _id: null,
                                totalPrice: { $sum: { $multiply: ['$stock', '$usd_gross_amount'] } }
                            }
                        }
                    ]);
                }
                let todayEarning = 0;
                let todayexpense = 0;
                if (todayOrderEarningObj && todayOrderEarningObj.length > 0 && todayOrderEarningObj[0].orderEarning) {
                    todayEarning += parseFloat(todayOrderEarningObj[0].orderEarning);
                }
                if (todaySubscriptionEarningObj && todaySubscriptionEarningObj.length > 0 && todaySubscriptionEarningObj[0].subscriptionEarning) {
                    todayEarning += parseFloat(todaySubscriptionEarningObj[0].subscriptionEarning);
                }
                if (todayExpenseAmountObj && todayExpenseAmountObj.length > 0 && todayExpenseAmountObj[0].todayTotalExpense) {
                    todayexpense = parseFloat(parseFloat(todayExpenseAmountObj[0].todayTotalExpense).toFixed(2));
                }
                let data = {};
                data.todayEarning = parseFloat(parseFloat(todayEarning).toFixed(2));
                data.todayexpense = parseFloat(parseFloat(todayexpense).toFixed(2));
                if (totalStockObj && totalStockObj.length > 0 && totalStockObj[0].totalStock) {
                    data.totalStock = parseInt(totalStockObj[0].totalStock);
                } else {
                    data.totalStock = 0;
                }
                if (totalPriceObj && totalPriceObj.length > 0 && totalPriceObj[0].totalPrice) {
                    data.totalPrice = parseFloat(parseFloat(totalPriceObj[0].totalPrice).toFixed(2));
                } else {
                    data.totalPrice = 0;
                }
                return responseManager.onSuccess('Today total summary...!', data, res);
            } else {
                return responseManager.badrequest({ message: 'Invalid currency...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}