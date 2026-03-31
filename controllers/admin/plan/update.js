const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const planModel = require('../../../models/plan.model');
const subscriptionModel = require('../../../models/subscriptionplan.model');
const addressModel = require('../../../models/address.model');
const awsCloud = require('../../../utilities/aws');
const async = require('async');
const PDFMerger = require('pdf-merger-js');
const axios = require('axios');
exports.planupdate = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { plans } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null) {
            if (plans && Array.isArray(plans) && plans.length > 0) {
                async.forEachSeries(plans, (plan, next_plan) => {
                    (async () => {
                        await primary.model(constants.MODELS.plans, planModel).findByIdAndUpdate(plan._id, { delivery: plan.delivery });
                        next_plan();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Plan updated successfully...', 1, res);
                });
            } else {
                return responseManager.badrequest({ message: 'Invalid plan details...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
// exports.newplanupdate = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
//         const { plans } = req.body;
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
//         if (adminData && adminData != null) {
//             if (plans && Array.isArray(plans) && plans.length > 0) {
//                 let url = process.env.DTDC_CONSIGNMENT_URL;
//                 var merger = new PDFMerger();
//                 async.forEachSeries(plans, (plan, next_plan) => {
//                     (async () => {
//                         let planData = await primary.model(constants.MODELS.plans, planModel).findById(plan._id).populate([
//                             { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionModel) },
//                             { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel) }
//                         ]).lean();
//                         let headerdata = {
//                             headers: {
//                                 'Content-Type': 'application/json;charset=UTF-8',
//                                 "Access-Control-Allow-Origin": "*",
//                                 "api-key": process.env.DTDC_CONSIGNMENT_API_KEY
//                             }
//                         };
//                         let orderconsignmentarray = [];
//                         let orderconsignmentobj = {
//                             "customer_code": process.env.DTDC_CONSIGNMENT_CUSTOMER_CODE,
//                             "service_type_id": process.env.DTDC_CONSIGNMENT_SERVICE_TYPE_ID,
//                             "load_type": process.env.DTDC_CONSIGNMENT_LOAD_TYPE,
//                             "description": "",
//                             "cod_favor_of": "",
//                             "cod_amount": "",
//                             "cod_collection_mode": "",
//                             "consignment_type": "Forward",
//                             "dimension_unit": planData.planid.dimension_unit,
//                             "length": planData.planid.productlength,
//                             "width": planData.planid.width,
//                             "height": planData.planid.height,
//                             "weight_unit": planData.planid.weight_unit,
//                             "weight": planData.planid.weight,
//                             "declared_value": planData.paidamount.toString(),
//                             "invoice_number": "",
//                             "invoice_date": "",
//                             "customer_reference_number": "1",
//                             "commodity_id": "magic hair care",
//                             "origin_details": {
//                                 "name": process.env.DTDC_ORIGIN_NAME,
//                                 "phone": process.env.DTDC_ORIGIN_PHONE,
//                                 "address_line_1": process.env.DTDC_ORIGIN_ADDRESS,
//                                 "pincode": process.env.DTDC_ORIGIN_PINCODE,
//                                 "city": process.env.DTDC_ORIGIN_CITY,
//                                 "state": process.env.DTDC_ORIGIN_STATE
//                             },
//                             "destination_details": {
//                                 "name": planData.addressid.fullname,
//                                 "phone": planData.addressid.mobile,
//                                 "alternate_phone": planData.addressid.alternate_phone,
//                                 "address_line_1": planData.addressid.building + ' ' + planData.addressid.sector + ' ' + planData.addressid.land_mark + ' ' + planData.addressid.city + ' ' + planData.addressid.state + ' ' + planData.addressid.country + ' ' + planData.addressid.pincode,
//                                 "pincode": planData.addressid.pincode,
//                                 "city": planData.addressid.city,
//                                 "state": planData.addressid.state
//                             }
//                         };
//                         orderconsignmentarray.push(orderconsignmentobj);
//                         let postdata = {
//                             "consignments": orderconsignmentarray
//                         }
//                         let responseData = await axios.post(url, postdata, headerdata);
//                         plan.delivery[0].shippingdata = responseData.data.data;
//                         let labalurl = process.env.DTDC_LABEL_API_URL;
//                         let labalheaderdata = {
//                             headers: {
//                                 'Content-Type': 'application/json;charset=UTF-8',
//                                 "Access-Control-Allow-Origin": "*",
//                                 "api-key": process.env.DTDC_CONSIGNMENT_API_KEY
//                             }
//                         };
//                         let labalpostdata = {
//                             "reference_number": responseData.data.data[0].reference_number
//                         };
//                         let response = await axios.post(labalurl, labalpostdata, labalheaderdata);
//                         if (response && response.data && response.data.data[0].label) {
//                             const buffer = Buffer.from(response.data.data[0].label, "base64");
//                             let labelresult = await awsCloud.saveToS3(buffer, adminData._id.toString(), 'application/pdf', 'Mergelabel');
//                             await primary.model(constants.MODELS.plans, planModel).findByIdAndUpdate(plan._id, { delivery: plan.delivery, labelpath: labelresult.data.Key });
//                             await merger.add(buffer);
//                             next_plan();
//                         } else {
//                             return responseManager.badrequest({ message: 'Error occur...!' }, res);
//                         }
//                     })().catch((error) => {
//                         return responseManager.onError(error, res);
//                     });
//                 }, async () => {
//                     const mergedPdfBuffer = await merger.saveAsBuffer();
//                     awsCloud.saveToS3(mergedPdfBuffer, adminData._id.toString(), 'application/pdf', 'Mergelabel').then((result) => {
//                         let data = {
//                             path: result.data.Key,
//                         };
//                         return responseManager.onSuccess('Plan updated successfully...', data, res);
//                     }).catch((error) => {
//                         return responseManager.onError(error, res);
//                     });
//                 });
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid plan details...!' }, res);
//             }
//         } else {
//             return responseManager.unauthorisedRequest(res);
//         }
//     } else {
//         return responseManager.unauthorisedRequest(res);
//     }
// }