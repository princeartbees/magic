const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const helper = require('../../../utilities/helper');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const addressModel = require('../../../models/address.model');
const orderModel = require('../../../models/orders.model');
const AwsCloud = require('../../../utilities/aws');
const jsonexcel = require('exceljs');
const fs = require('fs');
const excelFileName = 'downloadFiles/report.xlsx';
const async = require('async');
exports.shippedOrder = async (req, res) => {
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
                fullfill_status: 'shipped'
            }, {
                page,
                limit: parseInt(limit),
                sort: { createdAt: -1 },
                populate: { path: 'shippedBy', model: primary.model(constants.MODELS.admin, adminModel), select: 'name' },
                lean: true
            }).then((shippedOrderData) => {
                return responseManager.onSuccess('Shipped order list...', shippedOrderData, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.exportshippedorder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { status } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            if (status && status != null && status != undefined && status.trim() != '' && (status === 'pending' || status === 'ready_to_ship' || status === 'shipped' || status === 'delivered' || status === 'rto' || status === 'cancelled' || status === 'in_replace')) {
                filter.fullfill_status = status;
            }
            let allorder = await primary.model(constants.MODELS.order, orderModel).find({ ...filter }).populate({ path: 'addressId', model: primary.model(constants.MODELS.address, addressModel) }).sort({ _id: -1 }).lean();
            var ext = 'xlsx';
            var date = new Date();
            var timestamp = date.getTime().toString();
            const fileName = 'ordersReport/' + 'DOC' + '/ordersReport-' + helper.makeid(3) + timestamp + '.' + ext;
            const workbook = new jsonexcel.Workbook();
            const sheet1 = workbook.addWorksheet('salesReport');
            sheet1.columns = [
                {
                    header: 'Order ID',
                    key: 'orderid',
                    width: 30
                },
                {
                    header: 'Razorpay Order ID',
                    key: 'razorpay_orderid',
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
                    header: 'Payment Type',
                    key: 'payment_type',
                    width: 20
                },
                {
                    header: 'Payment ID',
                    key: 'paymentid',
                    width: 20
                },
                {
                    header: 'Fullname',
                    key: 'fullname',
                    width: 20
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
                    header: 'Order Status',
                    key: 'fullfill_status',
                    width: 80
                },
                {
                    header: 'Order Date',
                    key: 'orderAtTimestamp',
                    style: { numFmt: 'dd/mm/yyyy' },
                    width: 20
                }
            ];
            async.forEachSeries(allorder, (order, next_order) => {
                let product_namestr = "";
                async.forEachSeries(order.variants, (variant, next_variant) => {
                    (async () => {
                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
                        let strname = variantData.productId.en_product_name + ' ';
                        product_namestr += strname;
                        next_variant();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    let addressDetails = order.addressId.building + ' ' + order.addressId.sector + ' ' + order.addressId.land_mark + ' ' + order.addressId.pincode + ' ' + order.addressId.city + ' ' + order.addressId.state + ' ' + order.addressId.country;
                    let obj = {
                        orderid: order.orderId,
                        currency: order.currency,
                        payment_type: order.payment_type,
                        razorpay_orderid: order.razorpay_orderid,
                        productname: product_namestr,
                        total_quantity: order.total_quantity,
                        actualprice: order.total_price,
                        total_discount_amount: order.total_discount_amount,
                        total_gross_amount: order.total_gross_amount,
                        total_pscoupon_discount: order.total_pscoupon_discount,
                        use_coupon_code: order.use_coupon_code,
                        coupon_discount: order.coupon_discount,
                        total_gst: order.total_gst,
                        total_pay: order.total_pay,
                        paymentid: order.paymentId,
                        fullname: order.addressId.fullname,
                        mobile: order.addressId.mobile,
                        address: addressDetails,
                        fullfill_status: order.fullfill_status,
                        orderAtTimestamp: new Date(order.orderAtTimestamp)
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
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}