const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const userModel = require('../../../models/users.model');
const addressModel = require('../../../models/address.model');
const helper = require('../../../utilities/helper');
const AwsCloud = require('../../../utilities/aws');
const jsonexcel = require('exceljs');
const fs = require('fs');
const excelFileName = 'downloadFiles/report.xlsx';
const async = require('async');
exports.salereport = async (req, res) => {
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
                        primary.model(constants.MODELS.order, orderModel).paginate({
                            $or: [
                                { orderId: { '$regex': new RegExp(search, "i") } },
                                { invoiceNo: { '$regex': new RegExp(search, "i") } }
                            ],
                            fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                            financial_status: 'paid',
                            replaceorder: false,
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
                                { path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                                { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                            ],
                            lean: true
                        }).then((orders) => {
                            return responseManager.onSuccess('Total sale reports...!', orders, res);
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
                primary.model(constants.MODELS.order, orderModel).paginate({
                    $or: [
                        { orderId: { '$regex': new RegExp(search, "i") } },
                        { invoiceNo: { '$regex': new RegExp(search, "i") } }
                    ],
                    fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                    financial_status: 'paid',
                    replaceorder: false,
                    ...filter
                }, {
                    page,
                    limit: parseInt(limit),
                    sort: { _id: -1 },
                    populate: [
                        { path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                        { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                    ],
                    lean: true
                }).then((orders) => {
                    return responseManager.onSuccess('Total sale reports...!', orders, res);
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
exports.exportorderreport = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let { search, startDate, endDate, currency } = req.body;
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
                        let orders = await primary.model(constants.MODELS.order, orderModel).find({
                            $or: [
                                { orderId: { '$regex': new RegExp(search, "i") } },
                                { invoiceNo: { '$regex': new RegExp(search, "i") } }
                            ],
                            fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                            financial_status: 'paid',
                            replaceorder: false,
                            $and: [
                                { orderAtTimestamp: { $gte: startDateTimestamp } },
                                { orderAtTimestamp: { $lte: endDateTimestamp } }
                            ],
                            ...filter
                        }).populate([
                            { path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                            { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                        ]).sort({ _id: -1 }).lean();
                        var ext = 'xlsx';
                        var date = new Date();
                        var timestamp = date.getTime().toString();
                        const fileName = 'ordersReport/' + 'DOC' + '/ordersReport-' + helper.makeid(3) + timestamp + '.' + ext;
                        const workbook = new jsonexcel.Workbook();
                        const sheet1 = workbook.addWorksheet('salesReport');
                        sheet1.columns = [
                            {
                                header: 'Invoice Number',
                                key: 'invoice_no',
                                width: 30
                            },
                            {
                                header: 'Order ID',
                                key: 'orderid',
                                width: 30
                            },
                            {
                                header: 'Currency',
                                key: 'currency',
                                width: 20
                            },
                            {
                                header: 'Product Name',
                                key: 'productname',
                                width: 30
                            },
                            {
                                header: 'Total Quantity',
                                key: 'total_quantity',
                                width: 20
                            },
                            {
                                header: 'Actual Price',
                                key: 'actualprice',
                                width: 20
                            },
                            {
                                header: 'Discount Amount',
                                key: 'total_discount_amount',
                                width: 20
                            },
                            {
                                header: 'Gross Amount',
                                key: 'total_gross_amount',
                                width: 20
                            },
                            // {
                            //     header: 'Pricewithtax',
                            //     key: 'total_price_withtax',
                            //     width: 20
                            // },
                            {
                                header: 'Product Coupon Discount',
                                key: 'total_pscoupon_discount',
                                width: 30
                            },
                            {
                                header: 'Coupon Code',
                                key: 'use_coupon_code',
                                width: 20
                            },
                            {
                                header: 'Coupon Discount',
                                key: 'coupon_discount',
                                width: 20
                            },
                            {
                                header: 'Tax Amount',
                                key: 'total_gst',
                                width: 20
                            },
                            {
                                header: 'Total Pay',
                                key: 'total_pay',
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
                            },
                            {
                                header: 'Delivery Date',
                                key: 'deliverAtTimestamp',
                                style: { numFmt: 'dd/mm/yyyy' },
                                width: 20
                            },
                        ];
                        async.forEachSeries(orders, (order, next_order) => {
                            let product_namestr = "";
                            async.forEachSeries(order.variants, (variant, next_variant) => {
                                (async () => {
                                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
                                    let strname = variantData.productId.en_product_name.split(':')[0] + ' ';
                                    product_namestr += strname;
                                    next_variant();
                                })().catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }, () => {
                                let addressDetails = order.addressId.building + ' ' + order.addressId.sector + ' ' + order.addressId.land_mark + ' ' + order.addressId.pincode + ' ' + order.addressId.city + ' ' + order.addressId.state + ' ' + order.addressId.country;
                                let obj = {
                                    invoice_no: order.invoiceNo,
                                    orderid: order.orderId,
                                    currency: order.currency,
                                    productname: product_namestr,
                                    total_quantity: order.total_quantity,
                                    actualprice: order.total_price,
                                    total_discount_amount: order.total_discount_amount,
                                    total_gross_amount: order.total_gross_amount,
                                    // total_price_withtax: order.total_price_withtax,
                                    total_pscoupon_discount: order.total_pscoupon_discount,
                                    use_coupon_code: order.use_coupon_code,
                                    coupon_discount: order.coupon_discount,
                                    total_gst: order.total_gst,
                                    total_pay: order.total_pay,
                                    fullname: order.createBy.fullname,
                                    email: order.createBy.email,
                                    mobile: order.createBy.mobile,
                                    address: addressDetails,
                                    orderAtTimestamp: new Date(order.orderAtTimestamp),
                                    deliverAtTimestamp: new Date(order.deliverAtTimestamp),
                                };
                                sheet1.addRow(obj);
                                next_order();
                            });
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
                        // async.forEachSeries(orders, (order, next_order) => {
                        //     let addressDetails = order.addressId.building + ' ' + order.addressId.sector + ' ' + order.addressId.land_mark + ' ' + order.addressId.pincode + ' ' + order.addressId.city + ' ' + order.addressId.state + ' ' + order.addressId.country;
                        //     let obj = {
                        //         invoice_no: order.invoiceNo,
                        //         orderid: order.orderId,
                        //         currency: order.currency,
                        //         total_quantity: order.total_quantity,
                        //         actualprice: order.total_price,
                        //         total_discount_amount: order.total_discount_amount,
                        //         total_gross_amount: order.total_gross_amount,
                        //         // total_price_withtax: order.total_price_withtax,
                        //         total_pscoupon_discount : order.total_pscoupon_discount,
                        //         use_coupon_code: order.use_coupon_code,
                        //         coupon_discount: order.coupon_discount,
                        //         total_gst: order.total_gst,
                        //         total_pay: order.total_pay,
                        //         fullname: order.createBy.fullname,
                        //         email: order.createBy.email,
                        //         mobile: order.createBy.mobile,
                        //         address: addressDetails,
                        //         orderAtTimestamp: new Date(order.orderAtTimestamp),
                        //         deliverAtTimestamp: new Date(order.deliverAtTimestamp),
                        //     };
                        //     sheet1.addRow(obj);
                        //     next_order();
                        // }, () => {
                        //     workbook.xlsx.writeFile(excelFileName).then(() => {
                        //         var data = fs.readFileSync(excelFileName);
                        //         if (data) {
                        //             AwsCloud.saveToS3withFileName(data, req.token.adminId.toString(), 'application/vnd.ms-excel', fileName).then((fileresponse) => {
                        //                 return responseManager.onSuccess('file added successfully', fileresponse.data.Key, res);
                        //             }).catch((err) => {
                        //                 return responseManager.onError(err, res);
                        //             });
                        //         }
                        //     });
                        // });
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
                let orders = await primary.model(constants.MODELS.order, orderModel).find({
                    $or: [
                        { orderId: { '$regex': new RegExp(search, "i") } },
                        { invoiceNo: { '$regex': new RegExp(search, "i") } }
                    ],
                    fullfill_status: { $in: ['delivered', 'replaceaccept', 'replacerejected'] },
                    financial_status: 'paid',
                    replaceorder: false,
                    // $and: [
                    //     { orderAtTimestamp: { $gte: startTimestamp } },
                    //     { orderAtTimestamp: { $lte: endTimestamp } }
                    // ],
                    ...filter
                }).populate([
                    { path: 'addressId', model: primary.model(constants.MODELS.address, addressModel), select: '-status -createBy -createdAt -updatedAt -__v' },
                    { path: 'createBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                ]).sort({ _id: -1 }).lean();
                var ext = 'xlsx';
                var date = new Date();
                var timestamp = date.getTime().toString();
                const fileName = 'ordersReport/' + 'DOC' + '/ordersReport-' + helper.makeid(3) + timestamp + '.' + ext;
                const workbook = new jsonexcel.Workbook();
                const sheet1 = workbook.addWorksheet('salesReport');
                sheet1.columns = [
                    {
                        header: 'Invoice Number',
                        key: 'invoice_no',
                        width: 30
                    },
                    {
                        header: 'Order ID',
                        key: 'orderid',
                        width: 30
                    },
                    {
                        header: 'Currency',
                        key: 'currency',
                        width: 20
                    },
                    {
                        header: 'Product Name',
                        key: 'productname',
                        width: 30
                    },
                    {
                        header: 'Total Quantity',
                        key: 'total_quantity',
                        width: 20
                    },
                    {
                        header: 'Actual Price',
                        key: 'actualprice',
                        width: 20
                    },
                    {
                        header: 'Discount Amount',
                        key: 'total_discount_amount',
                        width: 20
                    },
                    {
                        header: 'Gross Amount',
                        key: 'total_gross_amount',
                        width: 20
                    },
                    {
                        header: 'Product Coupon Discount',
                        key: 'total_pscoupon_discount',
                        width: 30
                    },
                    // {
                    //     header: 'Pricewithtax',
                    //     key: 'total_price_withtax',
                    //     width: 20
                    // },
                    {
                        header: 'Coupon Code',
                        key: 'use_coupon_code',
                        width: 20
                    },
                    {
                        header: 'Coupon Discount',
                        key: 'coupon_discount',
                        width: 20
                    },
                    {
                        header: 'Tax Amount',
                        key: 'total_gst',
                        width: 20
                    },
                    {
                        header: 'Total Pay',
                        key: 'total_pay',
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
                    },
                    {
                        header: 'Delivery Date',
                        key: 'deliverAtTimestamp',
                        style: { numFmt: 'dd/mm/yyyy' },
                        width: 20
                    }
                ];
                async.forEachSeries(orders, (order, next_order) => {
                    let product_namestr = "";
                    async.forEachSeries(order.variants, (variant, next_variant) => {
                        (async () => {
                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
                            let strname = variantData.productId.en_product_name.split(':')[0] + ' ';
                            product_namestr += strname;
                            next_variant();
                        })().catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }, () => {
                        let addressDetails = order.addressId.building + ' ' + order.addressId.sector + ' ' + order.addressId.land_mark + ' ' + order.addressId.pincode + ' ' + order.addressId.city + ' ' + order.addressId.state + ' ' + order.addressId.country;
                        let obj = {
                            invoice_no: order.invoiceNo,
                            orderid: order.orderId,
                            currency: order.currency,
                            productname: product_namestr,
                            total_quantity: order.total_quantity,
                            actualprice: order.total_price,
                            total_discount_amount: order.total_discount_amount,
                            total_gross_amount: order.total_gross_amount,
                            total_pscoupon_discount: order.total_pscoupon_discount,
                            // total_price_withtax: order.total_price_withtax,
                            use_coupon_code: order.use_coupon_code,
                            coupon_discount: order.coupon_discount,
                            total_gst: order.total_gst,
                            total_pay: order.total_pay,
                            fullname: order.createBy.fullname,
                            email: order.createBy.email,
                            mobile: order.createBy.mobile,
                            address: addressDetails,
                            orderAtTimestamp: new Date(order.orderAtTimestamp),
                            deliverAtTimestamp: new Date(order.deliverAtTimestamp),
                        };
                        sheet1.addRow(obj);
                        next_order();
                    });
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
                // async.forEachSeries(orders, (order, next_order) => {
                //     let addressDetails = order.addressId.building + ' ' + order.addressId.sector + ' ' + order.addressId.land_mark + ' ' + order.addressId.pincode + ' ' + order.addressId.city + ' ' + order.addressId.state + ' ' + order.addressId.country;
                //     let obj = {
                //         invoice_no: order.invoiceNo,
                //         orderid: order.orderId,
                //         currency: order.currency,
                //         total_quantity: order.total_quantity,
                //         actualprice: order.total_price,
                //         total_discount_amount: order.total_discount_amount,
                //         total_gross_amount: order.total_gross_amount,
                //         total_pscoupon_discount: order.total_pscoupon_discount,
                //         // total_price_withtax: order.total_price_withtax,
                //         use_coupon_code: order.use_coupon_code,
                //         coupon_discount: order.coupon_discount,
                //         total_gst: order.total_gst,
                //         total_pay: order.total_pay,
                //         fullname: order.createBy.fullname,
                //         email: order.createBy.email,
                //         mobile: order.createBy.mobile,
                //         address: addressDetails,
                //         orderAtTimestamp: new Date(order.orderAtTimestamp),
                //         deliverAtTimestamp: new Date(order.deliverAtTimestamp),
                //     };
                //     sheet1.addRow(obj);
                //     next_order();
                // }, () => {
                //     workbook.xlsx.writeFile(excelFileName).then(() => {
                //         var data = fs.readFileSync(excelFileName);
                //         if (data) {
                //             AwsCloud.saveToS3withFileName(data, req.token.adminId.toString(), 'application/vnd.ms-excel', fileName).then((fileresponse) => {
                //                 return responseManager.onSuccess('file added successfully', fileresponse.data.Key, res);
                //             }).catch((err) => {
                //                 return responseManager.onError(err, res);
                //             });
                //         }
                //     });
                // });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}