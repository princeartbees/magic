// const mongoose = require('mongoose');
// const mongoConnection = require('../../../utilities/connection');
// const constants = require('../../../utilities/constants');
// const responseManager = require('../../../utilities/responseManager');
// const userModel = require('../../../models/users.model');
// const planModel = require('../../../models/plan.model');
// const axios = require('axios');
// exports.trackingDetails = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
//         if (userData && userData != null && userData.status === true) {
//             const { planid } = req.body;
//             if (planid && planid.trim() != '' && planid != null && planid != undefined && mongoose.Types.ObjectId.isValid(planid)) {
//                 let planData = await primary.model(constants.MODELS.plans, planModel).findById(planid).lean();
//                 if (planData && planData != null) {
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
//                     let postdata = {
//                         "TrkType": "cnno",
//                         "strcnno": planData.delivery[0].shippingdata[0].reference_number,
//                         "addtnlDtl": "Y"
//                     };
//                     let response = await axios.post(url, postdata, headerdata);
//                     planData.ordertrackingDetails = response.data;
//                     return responseManager.onSuccess('Plan tracking details...', planData, res);
//                 } else {
//                     return responseManager.badrequest({ message: 'Invalid plan id...!' }, res);
//                 }
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid plan id...!' }, res);
//             }
//         } else {
//             return responseManager.unauthorisedRequest(res);
//         }
//     } else {
//         return responseManager.unauthorisedRequest(res);
//     }
// }