const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const planModel = require('../../../models/plan.model');
const subscriptionModel = require('../../../models/subscriptionplan.model');
const addressModel = require('../../../models/address.model');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const sizeModel = require('../../../models/sizes.model');
const helper = require('../../../utilities/helper');
const AwsCloud = require('../../../utilities/aws');
const jsonexcel = require('exceljs');
const fs = require('fs');
const excelFileName = 'downloadFiles/report.xlsx';
const async = require('async');
exports.plansalereport = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search, startDate, endDate, currency } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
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
                        primary.model(constants.MODELS.plans, planModel).paginate({
                            $or: [
                                { orderid: { '$regex': new RegExp(search, "i") } }
                            ],
                            $and: [
                                { orderAtTimestamp: { $gte: startDateTimestamp } },
                                { orderAtTimestamp: { $lte: endDateTimestamp } }
                            ],
                            ...filter
                        }, {
                            page,
                            limit: parseInt(limit),
                            sort: { _id: -1 },
                            populate: [
                                { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionModel)},
                                { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                                { path: 'createdBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                            ],
                            lean: true
                        }).then((orders) => {
                            return responseManager.onSuccess('Total plan sale reports...!', orders, res);
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    } else {
                        return responseManager.badrequest({ message: 'End date must be greater then or equal to start date...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid start or end date...!' }, res);
                }
            } else {
                primary.model(constants.MODELS.plans, planModel).paginate({
                    $or: [
                        { orderid: { '$regex': new RegExp(search, "i") } }
                    ],
                    ...filter
                }, {
                    page,
                    limit: parseInt(limit),
                    sort: { _id: -1 },
                    populate: [
                        { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionModel)},
                        { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                        { path: 'createdBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                    ],
                    lean: true
                }).then((orders) => {
                    return responseManager.onSuccess('Total plan sale reports...!', orders, res);
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.plangetone = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { planid } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (planid && planid.trim() != '' && planid != null && mongoose.Types.ObjectId.isValid(planid)) {
                let planData = await primary.model(constants.MODELS.plans, planModel).findById(planid).populate([
                    { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionModel)},
                    { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                    { path: 'createdBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                ]).lean();
                return responseManager.onSuccess('Plan details...', planData, res);
            } else {
                return responseManager.badrequest({ message: 'Invalid plan id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.exportplanreport = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { search, startDate, endDate, currency } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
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
                        let orders = await primary.model(constants.MODELS.plans, planModel).find({
                            orderid: { '$regex': new RegExp(search, "i") },
                            $and: [
                                { orderAtTimestamp: { $gte: startDateTimestamp } },
                                { orderAtTimestamp: { $lte: endDateTimestamp } }
                            ],
                            ...filter
                        }).populate([
                            { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionModel) },
                            { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                            { path: 'createdBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                        ]).sort({ _id: -1 }).lean();
                        var ext = 'xlsx';
                        var date = new Date();
                        var timestamp = date.getTime().toString();
                        const fileName = 'planReport/' + 'DOC' + '/planReport-' + helper.makeid(3) + timestamp + '.' + ext;
                        const workbook = new jsonexcel.Workbook();
                        const sheet1 = workbook.addWorksheet('planReport');
                        sheet1.columns = [
                            {
                                header: 'Order ID',
                                key: 'orderid',
                                width: 30
                            },
                            {
                                header: 'Plan Name',
                                key: 'planname',
                                width: 30
                            },
                            {
                                header: 'Duration',
                                key: 'duration',
                                width: 30
                            },
                            {
                                header: 'Currency',
                                key: 'currency',
                                width: 20
                            },
                            {
                                header: 'Quantity',
                                key: 'quantity',
                                width: 20
                            },
                            {
                                header: 'Payment ID',
                                key: 'paymentid',
                                width: 30
                            },
                            {
                                header: 'No. Of Delivery',
                                key: 'delivery_number',
                                width: 20
                            },
                            {
                                header: 'No. Of Delivered',
                                key: 'delivered',
                                width: 20
                            },
                            {
                                header: 'Actual INRPrice',
                                key: 'inr_price',
                                width: 20
                            },
                            {
                                header: 'Discount INRAmount',
                                key: 'discount_inr_amount',
                                width: 20
                            },
                            // {
                            //     header: 'Actual USDPrice',
                            //     key: 'usd_price',
                            //     width: 20
                            // },
                            // {
                            //     header: 'Discount USDAmount',
                            //     key: 'discount_usd_amount',
                            //     width: 20
                            // },
                            {
                                header: 'Total Pay',
                                key: 'paidamount',
                                width: 20
                            },
                            {
                                header: 'Fullname',
                                key: 'fullname',
                                width: 20
                            },
                            {
                                header: 'Email',
                                key: 'email',
                                width: 30
                            },
                            {
                                header: 'Mobile',
                                key: 'mobile',
                                width: 20
                            },
                            {
                                header: 'Address',
                                key: 'address',
                                width: 80
                            },
                            {
                                header: 'Order Date',
                                key: 'orderAtTimestamp',
                                style: { numFmt: 'dd/mm/yyyy' },
                                width: 20
                            }
                        ];
                        async.forEachSeries(orders, (order, next_order) => {
                            let addressDetails = order.addressid.building + ' ' + order.addressid.sector + ' ' + order.addressid.land_mark + ' ' + order.addressid.pincode + ' ' + order.addressid.city + ' ' + order.addressid.state + ' ' + order.addressid.country;
                            let totaldeliverycount = order.delivery.filter(d => d.fullfill_status === 'delivered').length;
                            let obj = {
                                orderid: order.orderid,
                                planname: order.planid.planname,
                                duration: order.planid.duration,
                                currency: order.currency,
                                quantity: order.quantity,
                                paymentid: order.paymentid,
                                delivery_number: order.planid.delivery_number,
                                delivered : totaldeliverycount,
                                inr_price: order.planid.inr_price,
                                discount_inr_amount: order.planid.discount_inr_amount,
                                // usd_price: order.planid.usd_price,
                                // discount_usd_amount: order.planid.discount_usd_amount,
                                paidamount: order.paidamount,
                                fullname: order.createdBy.fullname,
                                email: order.createdBy.email,
                                mobile: order.createdBy.mobile,
                                address: addressDetails,
                                orderAtTimestamp: new Date(order.orderAtTimestamp)
                            };
                            sheet1.addRow(obj);
                            next_order();
                        }, () => {
                            workbook.xlsx.writeFile(excelFileName).then(() => {
                                var data = fs.readFileSync(excelFileName);
                                if (data) {
                                    AwsCloud.saveToS3withFileName(data, req.token.adminId.toString(), 'application/vnd.ms-excel', fileName).then((fileresponse) => {
                                        return responseManager.onSuccess('file added successfully', fileresponse.data.Key, res);
                                    }).catch((err) => {
                                        return responseManager.onError(err, res);
                                    });
                                }
                            });
                        });
                    } else {
                        return responseManager.badrequest({ message: 'End date must be greater then or equal to start date...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid start or end date...!' }, res);
                }
            } else {
                // let currentDate = new Date();
                // let startTimestamp = parseInt(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1, 0, 0, 0, 0).getTime());
                // let endTimestamp = parseInt(new Date(currentDate.getFullYear(), parseInt(currentDate.getMonth() + 1), 0, 23, 59, 59, 999).getTime());
                let orders = await primary.model(constants.MODELS.plans, planModel).find({
                    orderid: { '$regex': new RegExp(search, "i") },
                    // $and: [
                    //     { orderAtTimestamp: { $gte: startTimestamp } },
                    //     { orderAtTimestamp: { $lte: endTimestamp } }
                    // ],
                    ...filter
                }).populate([
                    { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionModel)},
                    { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                    { path: 'createdBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                ]).sort({ _id: -1 }).lean();
                var ext = 'xlsx';
                var date = new Date();
                var timestamp = date.getTime().toString();
                const fileName = 'planReport/' + 'DOC' + '/planReport-' + helper.makeid(3) + timestamp + '.' + ext;
                const workbook = new jsonexcel.Workbook();
                const sheet1 = workbook.addWorksheet('planReport');
                sheet1.columns = [
                    {
                        header: 'Order ID',
                        key: 'orderid',
                        width: 30
                    },
                    {
                        header: 'Plan Name',
                        key: 'planname',
                        width: 30
                    },
                    {
                        header: 'Duration',
                        key: 'duration',
                        width: 30
                    },
                    {
                        header: 'Currency',
                        key: 'currency',
                        width: 20
                    },
                    {
                        header: 'Quantity',
                        key: 'quantity',
                        width: 20
                    },
                    {
                        header: 'Payment ID',
                        key: 'paymentid',
                        width: 30
                    },
                    {
                        header: 'No. Of Delivery',
                        key: 'delivery_number',
                        width: 20
                    },
                    {
                        header: 'No. Of Delivered',
                        key: 'delivered',
                        width: 20
                    },
                    {
                        header: 'Actual INRPrice',
                        key: 'inr_price',
                        width: 20
                    },
                    {
                        header: 'Discount INRAmount',
                        key: 'discount_inr_amount',
                        width: 20
                    },
                    // {
                    //     header: 'Actual USDPrice',
                    //     key: 'usd_price',
                    //     width: 20
                    // },
                    // {
                    //     header: 'Discount USDAmount',
                    //     key: 'discount_usd_amount',
                    //     width: 20
                    // },
                    {
                        header: 'Total Pay',
                        key: 'paidamount',
                        width: 20
                    },
                    {
                        header: 'Fullname',
                        key: 'fullname',
                        width: 20
                    },
                    {
                        header: 'Email',
                        key: 'email',
                        width: 30
                    },
                    {
                        header: 'Mobile',
                        key: 'mobile',
                        width: 20
                    },
                    {
                        header: 'Address',
                        key: 'address',
                        width: 80
                    },
                    {
                        header: 'Order Date',
                        key: 'orderAtTimestamp',
                        style: { numFmt: 'dd/mm/yyyy' },
                        width: 20
                    }
                ];
                async.forEachSeries(orders, (order, next_order) => {
                    let addressDetails = order.addressid.building + ' ' + order.addressid.sector + ' ' + order.addressid.land_mark + ' ' + order.addressid.pincode + ' ' + order.addressid.city + ' ' + order.addressid.state + ' ' + order.addressid.country;
                    let totaldeliverycount = order.delivery.filter(d => d.fullfill_status === 'delivered').length;
                    let obj = {
                        orderid: order.orderid,
                        planname: order.planid.planname,
                        duration: order.planid.duration,
                        currency: order.currency,
                        quantity: order.quantity,
                        paymentid: order.paymentid,
                        delivery_number: order.planid.delivery_number,
                        delivered : totaldeliverycount,
                        inr_price: order.planid.inr_price,
                        discount_inr_amount: order.planid.discount_inr_amount,
                        // usd_price: order.planid.usd_price,
                        // discount_usd_amount: order.planid.discount_usd_amount,
                        paidamount: order.paidamount,
                        fullname: order.createdBy.fullname,
                        email: order.createdBy.email,
                        mobile: order.createdBy.mobile,
                        address: addressDetails,
                        orderAtTimestamp: new Date(order.orderAtTimestamp)
                    };
                    sheet1.addRow(obj);
                    next_order();
                }, () => {
                    workbook.xlsx.writeFile(excelFileName).then(() => {
                        var data = fs.readFileSync(excelFileName);
                        if (data) {
                            AwsCloud.saveToS3withFileName(data, req.token.adminId.toString(), 'application/vnd.ms-excel', fileName).then((fileresponse) => {
                                return responseManager.onSuccess('file added successfully', fileresponse.data.Key, res);
                            }).catch((err) => {
                                return responseManager.onError(err, res);
                            });
                        }
                    });
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}