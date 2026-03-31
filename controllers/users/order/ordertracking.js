const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const orderModel = require('../../../models/orders.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const axios = require('axios');
const async = require('async');
// exports.getordertrackingdetails = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let { orderid, language } = req.body;
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
//         if (userData && userData != null && userData.status === true) {
//             let selectkey = 'en_product_name bannerImage mobile_banner';
//             if (language && language.trim() != '' && language === 'gujarati') {
//                 selectkey = 'gu_product_name bannerImage mobile_banner';
//             } else if (language && language.trim() != '' && language === 'hindi') {
//                 selectkey = 'hi_product_name bannerImage mobile_banner';
//             } else if (language && language.trim() != '' && language === 'marathi') {
//                 selectkey = 'mr_product_name bannerImage mobile_banner';
//             }
//             if (orderid && orderid.trim() != '' && mongoose.Types.ObjectId.isValid(orderid)) {
//                 let orderData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).populate({ path: 'variants.variantId', model: primary.model(constants.MODELS.variant, variantModel), select: 'productId' }).lean();
//                 if (orderData && orderData != null) {
//                     let url = process.env.DTDC_ORDERTRACKING_API_URL;
//                     let headerdata = {
//                         headers: {
//                             'Content-Type': 'application/json;charset=UTF-8',
//                             "Access-Control-Allow-Origin": "*",
//                             "x-access-token": process.env.DTDC_ORDERTRACKING_ACCESSTOKEN,
//                             "Cookie": process.env.DTDC_ORDERTRACKING_COOKIE,
//                             "JSESSIONID": process.env.DTDC_ORDERTRACKING_JSESSIONID
//                         }
//                     };
//                     async.forEachSeries(orderData.variants, (variant, next_variant) => {
//                         (async () => {
//                             let postdata = {
//                                 "TrkType": "cnno",
//                                 "strcnno": variant.shippingdata[0].reference_number,
//                                 "addtnlDtl": "Y"
//                             };
//                             let response = await axios.post(url, postdata, headerdata);
//                             variant.ordertrackingDetails = response.data;
//                             let productData = await primary.model(constants.MODELS.product, productModel).findById(variant.variantId.productId).select(selectkey).lean();
//                             variant.variantId.productId = productData
//                             next_variant();
//                         })().catch((error) => {
//                             return responseManager.onError(error, res);
//                         })
//                     }, () => {
//                         return responseManager.onSuccess('Tracking details...', orderData, res);
//                     });
//                 } else {
//                     return responseManager.badrequest({ message: 'Invalid orderid...!' }, res);
//                 }
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid orderid...!' }, res);
//             }
//         } else {
//             return responseManager.unauthorisedRequest(res);
//         }
//     } else {
//         return responseManager.unauthorisedRequest(res);
//     }
// }
exports.newgetordertrackingdetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { orderid, language } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let selectkey = 'en_product_name bannerImage mobile_banner';
            if (language && language.trim() != '' && language === 'gujarati') {
                selectkey = 'gu_product_name bannerImage mobile_banner';
            } else if (language && language.trim() != '' && language === 'hindi') {
                selectkey = 'hi_product_name bannerImage mobile_banner';
            } else if (language && language.trim() != '' && language === 'marathi') {
                selectkey = 'mr_product_name bannerImage mobile_banner';
            }
            if (orderid && orderid != null && orderid != undefined && orderid.trim() != '' && mongoose.Types.ObjectId.isValid(orderid)) {
                let orderData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).lean();
                if (orderData && orderData != null) {
                    if (orderData && orderData.shiprocket_tracking && orderData.shiprocket_tracking != null && orderData.shiprocket_tracking.channel_order_id && orderData.shiprocket_tracking.channel_order_id != null && orderData.shiprocket_tracking.channel_order_id.trim() != '') {
                        let headers = {
                            headers: {
                                "Content-Type": 'application/json',
                                "Access-Control-Allow-Origin": "*"
                            }
                        };
                        let postdata = {
                            "email": process.env.SHIPROCKEMAIL,
                            "password": process.env.SHIPROCKEMAILPASS
                        };
                        let tokenresponse = await axios.post(process.env.SHIPROCKTOKENAPIURL, postdata, headers);
                        if (tokenresponse && tokenresponse != '' && tokenresponse != null && tokenresponse != undefined && tokenresponse.data.token && tokenresponse.data.token != undefined) {
                            let token = 'Bearer ' + tokenresponse.data.token;
                            let orderheader = {
                                headers: {
                                    "Content-Type": 'application/json',
                                    "Access-Control-Allow-Origin": "*",
                                    "Authorization": token
                                }
                            };
                            let trackingurl = process.env.SHIPROCKORDERTRACKINGURL + orderData.shiprocket_tracking.channel_order_id;
                            let ordertrackingres = await axios.get(trackingurl, orderheader);
                            return responseManager.onSuccess('Order Tracking details...', ordertrackingres.data, res);
                        } else {
                            return responseManager.onError('Unable to get shiprocket token to tracking order, something went wrong...!', res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Oreder delivery type is not Shiprocket so you can not get tracking details...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid order id, Please provide valid order id and try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid order id, Please provide valid order id and try again...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}