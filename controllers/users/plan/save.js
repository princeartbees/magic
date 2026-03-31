const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const planModel = require('../../../models/plan.model');
const helper = require('../../../utilities/helper');
const subscriptionplanModel = require('../../../models/subscriptionplan.model');
const addressModel = require('../../../models/address.model');
const orderModel = require('../../../models/orders.model');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
function addWorkingDays(orderAt_timestamp) {
    let deliverAt = new Date(orderAt_timestamp);
    let count = 1;
    while (count < 7) {
        if ((deliverAt.getDay() == 0 || deliverAt.getDay() == 6)) {
            deliverAt.setDate(deliverAt.getDate() + 1);
            continue;
        }
        deliverAt.setDate(deliverAt.getDate() + 1);
        count++;
    }
    let deliver_timestamp = deliverAt.getTime();
    return { deliverAt, deliver_timestamp };
}
// exports.newsaveplan = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
//         if (userData && userData != null && userData.status === true) {
//             const { planid, paymentid, paidamount, addressid, previousplanid } = req.body;
//             if (planid && planid.trim() != '' && mongoose.Types.ObjectId.isValid(planid)) {
//                 if (addressid && addressid.trim() != '' && addressid != null && mongoose.Types.ObjectId.isValid(addressid)) {
//                     let addressData = await primary.model(constants.MODELS.address, addressModel).findById(addressid).lean();
//                     if (addressData && addressData != null && addressData.status === true) {
//                         let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findById(planid).lean();
//                         if (planData && planData != null && planData.status === true) {
//                             if (paymentid && paymentid.trim() != '') {
//                                 if (paidamount && paidamount != '' && paidamount != null && !isNaN(paidamount) && parseFloat(paidamount) > 0) {
//                                     if (previousplanid && previousplanid.trim() != '' && previousplanid != null && mongoose.Types.ObjectId.isValid(previousplanid)) {
//                                         await primary.model(constants.MODELS.plans, planModel).findByIdAndUpdate(previousplanid, { is_renew: true });
//                                     }
//                                     let timestamp = parseInt(Date.now() + 19800000);
//                                     let planNo = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments());
//                                     let planId = helper.generateOrderId(planNo + 1);
//                                     if (planData.duration === '3months') {
//                                         let { deliverAt, deliver_timestamp } = addWorkingDays(timestamp);
//                                         let finalarray = [];
//                                         let dateobj = {
//                                             deliverydate: deliverAt,
//                                             deliverytimestamp: deliver_timestamp,
//                                             fullfill_status: 'pending'
//                                         };
//                                         finalarray.push(dateobj);
//                                         let obj = {
//                                             orderid: planId,
//                                             paidamount: parseFloat(paidamount),
//                                             currency: userData.base_currency,
//                                             planid: new mongoose.Types.ObjectId(planid),
//                                             quantity: planData.quantity,
//                                             addressid: new mongoose.Types.ObjectId(addressid),
//                                             paymentid: paymentid,
//                                             orderAt: new Date(),
//                                             orderAtTimestamp: parseInt(Date.now() + 19800000),
//                                             delivery: finalarray,
//                                             status: 'paid',
//                                             createdBy: new mongoose.Types.ObjectId(userData._id),
//                                             updatedBy: new mongoose.Types.ObjectId(userData._id)
//                                         };
//                                         let newplanData = await primary.model(constants.MODELS.plans, planModel).create(obj);
//                                         let finalplanData = await primary.model(constants.MODELS.plans, planModel).findById(newplanData._id).populate({path : 'planid', model : primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel)}).lean();
//                                         return responseManager.onSuccess('Plan buy successfully...', finalplanData, res);
//                                     } else if (planData.duration === '6months') {
//                                         let currenttimestamp = parseInt(Date.now() + 19800000);
//                                         let finalarray = [];
//                                         let { deliverAt, deliver_timestamp } = addWorkingDays(currenttimestamp);
//                                         let dateobj = {
//                                             deliverydate: deliverAt,
//                                             deliverytimestamp: deliver_timestamp,
//                                             fullfill_status: 'pending'
//                                         };
//                                         finalarray.push(dateobj);
//                                         while (finalarray.length < planData.delivery_number) {
//                                             let aftermonth = parseInt(6 / planData.delivery_number);
//                                             let startDate = new Date(parseInt(deliver_timestamp));
//                                             let after3monthdate = new Date(startDate.getFullYear(), startDate.getMonth() + aftermonth, startDate.getDate(), 23, 59, 59, 999);
//                                             let after3monthtimestamp = after3monthdate.getTime();
//                                             let seconddateobj = {
//                                                 deliverydate: after3monthdate,
//                                                 deliverytimestamp: after3monthtimestamp,
//                                                 fullfill_status: 'pending'
//                                             };
//                                             finalarray.push(seconddateobj);
//                                             deliver_timestamp = after3monthtimestamp;
//                                         }
//                                         // let nextstartDate = new Date(parseInt(after3monthtimestamp));
//                                         // let next3monthdate = new Date(nextstartDate.getFullYear(), nextstartDate.getMonth() + planData.delivery_month, 1);
//                                         // let next3monthtimestamp = next3monthdate.getTime();
//                                         // let thirddateobj = {
//                                         //     thirddeliverydate: next3monthdate,
//                                         //     deliverytimestamp: next3monthtimestamp,
//                                         //     fullfill_status: 'pending'
//                                         // };
//                                         // finalarray.push(thirddateobj);
//                                         let obj = {
//                                             orderid: planId,
//                                             paidamount: parseFloat(paidamount),
//                                             currency: userData.base_currency,
//                                             planid: new mongoose.Types.ObjectId(planid),
//                                             quantity: planData.quantity,
//                                             addressid: new mongoose.Types.ObjectId(addressid),
//                                             paymentid: paymentid,
//                                             orderAt: new Date(),
//                                             orderAtTimestamp: parseInt(Date.now() + 19800000),
//                                             delivery: finalarray,
//                                             status: 'paid',
//                                             createdBy: new mongoose.Types.ObjectId(userData._id),
//                                             updatedBy: new mongoose.Types.ObjectId(userData._id)
//                                         };
//                                         let newplanData = await primary.model(constants.MODELS.plans, planModel).create(obj);
//                                         let finalplanData = await primary.model(constants.MODELS.plans, planModel).findById(newplanData._id).populate({path : 'planid', model : primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel)}).lean();
//                                         return responseManager.onSuccess('Plan buy successfully...', finalplanData, res);
//                                     } else if (planData.duration === '12months') {
//                                         let currenttimestamp = parseInt(Date.now() + 19800000);
//                                         let finalarray = [];
//                                         let { deliverAt, deliver_timestamp } = addWorkingDays(currenttimestamp);
//                                         let dateobj = {
//                                             deliverydate: deliverAt,
//                                             deliverytimestamp: deliver_timestamp,
//                                             fullfill_status: 'pending'
//                                         };
//                                         finalarray.push(dateobj);
//                                         while (finalarray.length < planData.delivery_number) {
//                                             let aftermonth = parseInt(12 / planData.delivery_number);
//                                             let startDate = new Date(parseInt(deliver_timestamp));
//                                             let after3monthdate = new Date(startDate.getFullYear(), startDate.getMonth() + aftermonth, startDate.getDate(), 23, 59, 59, 999);
//                                             let after3monthtimestamp = after3monthdate.getTime();
//                                             let seconddateobj = {
//                                                 deliverydate: after3monthdate,
//                                                 deliverytimestamp: after3monthtimestamp,
//                                                 fullfill_status: 'pending'
//                                             };
//                                             finalarray.push(seconddateobj);
//                                             deliver_timestamp = after3monthtimestamp;
//                                         }
//                                         // let startDate = new Date(parseInt(deliver_timestamp));
//                                         // let after3monthdate = new Date(startDate.getFullYear(), startDate.getMonth() + planData.delivery_month, 1);
//                                         // let after3monthtimestamp = after3monthdate.getTime();
//                                         // let seconddateobj = {
//                                         //     seconddeliverydate: after3monthdate,
//                                         //     deliverytimestamp: after3monthtimestamp,
//                                         //     fullfill_status: 'pending'
//                                         // };
//                                         // finalarray.push(seconddateobj);
//                                         // let nextstartDate = new Date(parseInt(after3monthtimestamp));
//                                         // let next3monthdate = new Date(nextstartDate.getFullYear(), nextstartDate.getMonth() + planData.delivery_month, 1);
//                                         // let next3monthtimestamp = next3monthdate.getTime();
//                                         // let thirddateobj = {
//                                         //     thirddeliverydate: next3monthdate,
//                                         //     deliverytimestamp: next3monthtimestamp,
//                                         //     fullfill_status: 'pending'
//                                         // };
//                                         // finalarray.push(thirddateobj);
//                                         // let nextDate = new Date(parseInt(next3monthtimestamp));
//                                         // let nextmonthdate = new Date(nextDate.getFullYear(), nextDate.getMonth() + planData.delivery_month, 1);
//                                         // let nextmonthtimestamp = nextmonthdate.getTime();
//                                         // let fourthdateobj = {
//                                         //     fourthdeliverydate: nextmonthdate,
//                                         //     deliverytimestamp: nextmonthtimestamp,
//                                         //     fullfill_status: 'pending'
//                                         // };
//                                         // finalarray.push(fourthdateobj);
//                                         let obj = {
//                                             orderid: planId,
//                                             paidamount: parseFloat(paidamount),
//                                             currency: userData.base_currency,
//                                             planid: new mongoose.Types.ObjectId(planid),
//                                             quantity: planData.quantity,
//                                             addressid: new mongoose.Types.ObjectId(addressid),
//                                             paymentid: paymentid,
//                                             orderAt: new Date(),
//                                             orderAtTimestamp: parseInt(Date.now() + 19800000),
//                                             delivery: finalarray,
//                                             status: 'paid',
//                                             createdBy: new mongoose.Types.ObjectId(userData._id),
//                                             updatedBy: new mongoose.Types.ObjectId(userData._id)
//                                         };
//                                         let newplanData = await primary.model(constants.MODELS.plans, planModel).create(obj);
//                                         let finalplanData = await primary.model(constants.MODELS.plans, planModel).findById(newplanData._id).populate({path : 'planid', model : primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel)}).lean();
//                                         return responseManager.onSuccess('Plan buy successfully...', finalplanData, res);
//                                     }
//                                 } else {
//                                     return responseManager.badrequest({ message: 'Invalid payment amount...!' }, res);
//                                 }
//                             } else {
//                                 return responseManager.badrequest({ message: 'Invalid payment id...!' }, res);
//                             }
//                         } else {
//                             return responseManager.badrequest({ message: 'Invalid plan id...!' }, res);
//                         }
//                     } else {
//                         return responseManager.badrequest({ message: 'Invalid address id...!' }, res);
//                     }
//                 } else {
//                     return responseManager.badrequest({ message: 'Invalid address id...!' }, res);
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
exports.saveplan = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            const { planid, razorpay_orderid, razorpay_signature, paymentid, paidamount, addressid, previousplanid, order_from } = req.body;
            if (planid && planid.trim() != '' && mongoose.Types.ObjectId.isValid(planid)) {
                if (addressid && addressid.trim() != '' && addressid != null && mongoose.Types.ObjectId.isValid(addressid)) {
                    if (order_from && order_from.trim() != '' && order_from != null && order_from != undefined && (order_from == 'Web' || order_from == 'Mobile')) {
                        let addressData = await primary.model(constants.MODELS.address, addressModel).findById(addressid).lean();
                        if (addressData && addressData != null && addressData.status === true) {
                            let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findById(planid).lean();
                            if (planData && planData != null && planData.status === true) {
                                if (paymentid && paymentid.trim() != '') {
                                    if (razorpay_orderid && razorpay_orderid.trim() != '' && razorpay_orderid != null && razorpay_orderid != undefined) {
                                        if (razorpay_signature && razorpay_signature.trim() != '' && razorpay_signature != null && razorpay_signature != undefined) {
                                            let checkpaymentidExistinplan = await primary.model(constants.MODELS.plans, planModel).findOne({ paymentid: paymentid }).lean();
                                            let checkpaymentidExistinorder = await primary.model(constants.MODELS.order, orderModel).findOne({ paymentId: paymentid }).lean();
                                            if (checkpaymentidExistinplan == null && checkpaymentidExistinorder == null) {
                                                const shasum = crypto.createHmac('sha256', process.env.LIVE_RAZORPAY_KEYSECRET);
                                                shasum.update(razorpay_orderid + '|' + paymentid);
                                                const generated_signature = shasum.digest('hex');
                                                if (generated_signature == razorpay_signature) {
                                                    if (paidamount && paidamount != '' && paidamount != null && !isNaN(paidamount) && parseFloat(paidamount) > 0) {
                                                        if (previousplanid && previousplanid.trim() != '' && previousplanid != null && mongoose.Types.ObjectId.isValid(previousplanid)) {
                                                            await primary.model(constants.MODELS.plans, planModel).findByIdAndUpdate(previousplanid, { is_renew: true });
                                                        }
                                                        let timestamp = parseInt(Date.now() + 19800000);
                                                        let planNo = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments());
                                                        let planId = helper.generateOrderId(planNo + 1);
                                                        if (planData.duration === '3months') {
                                                            let { deliverAt, deliver_timestamp } = addWorkingDays(timestamp);
                                                            let finalarray = [];
                                                            let dateobj = {
                                                                deliverydate: deliverAt,
                                                                deliverytimestamp: deliver_timestamp,
                                                                fullfill_status: 'pending'
                                                            };
                                                            finalarray.push(dateobj);
                                                            let obj = {
                                                                orderid: planId,
                                                                paidamount: parseFloat(paidamount),
                                                                currency: userData.base_currency,
                                                                planid: new mongoose.Types.ObjectId(planid),
                                                                quantity: planData.quantity,
                                                                addressid: new mongoose.Types.ObjectId(addressid),
                                                                paymentid: paymentid,
                                                                order_from : order_from,
                                                                orderAt: new Date(),
                                                                orderAtTimestamp: parseInt(Date.now() + 19800000),
                                                                delivery: finalarray,
                                                                status: 'paid',
                                                                createdBy: new mongoose.Types.ObjectId(userData._id),
                                                                updatedBy: new mongoose.Types.ObjectId(userData._id)
                                                            };
                                                            let newplanData = await primary.model(constants.MODELS.plans, planModel).create(obj);
                                                            let finalplanData = await primary.model(constants.MODELS.plans, planModel).findById(newplanData._id).populate({ path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel) }).lean();
                                                            let mailTransporter = nodemailer.createTransport({
                                                                service: 'gmail',
                                                                auth: {
                                                                    user: process.env.EMAIL,
                                                                    pass: process.env.PASSWORD
                                                                }
                                                            });
                                                            let mailDetails = {
                                                                from: process.env.EMAIL,
                                                                to: process.env.ORDER_NOTIFICATION_EMAIL,
                                                                subject: 'New Plan Placed By User',
                                                                text: `Plan MongoID : ${newplanData._id.toString()} - planId : ${planId} - deliverAt : ${deliverAt}`
                                                            };
                                                            mailTransporter.sendMail(mailDetails, function (error, data) {
                                                                if (error) {
                                                                    return responseManager.onError(error, res);
                                                                } else {
                                                                    let plan_mailDetails = {
                                                                        from: process.env.EMAIL,
                                                                        to: process.env.ORDER_NOTIFICATION_EMAIL2,
                                                                        subject: 'New Plan Placed By User',
                                                                        text: `Plan MongoID : ${newplanData._id.toString()} - planId : ${planId} - deliverAt : ${deliverAt}`
                                                                    };
                                                                    mailTransporter.sendMail(plan_mailDetails, function (error, data) {
                                                                        return responseManager.onSuccess('Plan buy successfully...', finalplanData, res);
                                                                    });
                                                                }
                                                            });
                                                        } else if (planData.duration === '6months') {
                                                            let currenttimestamp = parseInt(Date.now() + 19800000);
                                                            let finalarray = [];
                                                            let { deliverAt, deliver_timestamp } = addWorkingDays(currenttimestamp);
                                                            let dateobj = {
                                                                deliverydate: deliverAt,
                                                                deliverytimestamp: deliver_timestamp,
                                                                fullfill_status: 'pending'
                                                            };
                                                            finalarray.push(dateobj);
                                                            while (finalarray.length < planData.delivery_number) {
                                                                let aftermonth = parseInt(6 / planData.delivery_number);
                                                                let startDate = new Date(parseInt(deliver_timestamp));
                                                                let after3monthdate = new Date(startDate.getFullYear(), startDate.getMonth() + aftermonth, startDate.getDate(), 23, 59, 59, 999);
                                                                let after3monthtimestamp = after3monthdate.getTime();
                                                                let seconddateobj = {
                                                                    deliverydate: after3monthdate,
                                                                    deliverytimestamp: after3monthtimestamp,
                                                                    fullfill_status: 'pending'
                                                                };
                                                                finalarray.push(seconddateobj);
                                                                deliver_timestamp = after3monthtimestamp;
                                                            }
                                                            // let nextstartDate = new Date(parseInt(after3monthtimestamp));
                                                            // let next3monthdate = new Date(nextstartDate.getFullYear(), nextstartDate.getMonth() + planData.delivery_month, 1);
                                                            // let next3monthtimestamp = next3monthdate.getTime();
                                                            // let thirddateobj = {
                                                            //     thirddeliverydate: next3monthdate,
                                                            //     deliverytimestamp: next3monthtimestamp,
                                                            //     fullfill_status: 'pending'
                                                            // };
                                                            // finalarray.push(thirddateobj);
                                                            let obj = {
                                                                orderid: planId,
                                                                paidamount: parseFloat(paidamount),
                                                                currency: userData.base_currency,
                                                                planid: new mongoose.Types.ObjectId(planid),
                                                                quantity: planData.quantity,
                                                                addressid: new mongoose.Types.ObjectId(addressid),
                                                                paymentid: paymentid,
                                                                order_from : order_from,
                                                                orderAt: new Date(),
                                                                orderAtTimestamp: parseInt(Date.now() + 19800000),
                                                                delivery: finalarray,
                                                                status: 'paid',
                                                                createdBy: new mongoose.Types.ObjectId(userData._id),
                                                                updatedBy: new mongoose.Types.ObjectId(userData._id)
                                                            };
                                                            let newplanData = await primary.model(constants.MODELS.plans, planModel).create(obj);
                                                            let finalplanData = await primary.model(constants.MODELS.plans, planModel).findById(newplanData._id).populate({ path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel) }).lean();
                                                            let mailTransporter = nodemailer.createTransport({
                                                                service: 'gmail',
                                                                auth: {
                                                                    user: process.env.EMAIL,
                                                                    pass: process.env.PASSWORD
                                                                }
                                                            });
                                                            let mailDetails = {
                                                                from: process.env.EMAIL,
                                                                to: process.env.ORDER_NOTIFICATION_EMAIL,
                                                                subject: 'New Plan Placed By User',
                                                                text: `Plan MongoID : ${newplanData._id.toString()} - planId : ${planId} - deliverAt : ${deliverAt}`
                                                            };
                                                            mailTransporter.sendMail(mailDetails, function (error, data) {
                                                                if (error) {
                                                                    return responseManager.onError(error, res);
                                                                } else {
                                                                    let plan_mailDetails = {
                                                                        from: process.env.EMAIL,
                                                                        to: process.env.ORDER_NOTIFICATION_EMAIL2,
                                                                        subject: 'New Plan Placed By User',
                                                                        text: `Plan MongoID : ${newplanData._id.toString()} - planId : ${planId} - deliverAt : ${deliverAt}`
                                                                    };
                                                                    mailTransporter.sendMail(plan_mailDetails, function (error, data) {
                                                                        return responseManager.onSuccess('Plan buy successfully...', finalplanData, res);
                                                                    });
                                                                }
                                                            });
                                                        } else if (planData.duration === '12months') {
                                                            let currenttimestamp = parseInt(Date.now() + 19800000);
                                                            let finalarray = [];
                                                            let { deliverAt, deliver_timestamp } = addWorkingDays(currenttimestamp);
                                                            let dateobj = {
                                                                deliverydate: deliverAt,
                                                                deliverytimestamp: deliver_timestamp,
                                                                fullfill_status: 'pending'
                                                            };
                                                            finalarray.push(dateobj);
                                                            while (finalarray.length < planData.delivery_number) {
                                                                let aftermonth = parseInt(12 / planData.delivery_number);
                                                                let startDate = new Date(parseInt(deliver_timestamp));
                                                                let after3monthdate = new Date(startDate.getFullYear(), startDate.getMonth() + aftermonth, startDate.getDate(), 23, 59, 59, 999);
                                                                let after3monthtimestamp = after3monthdate.getTime();
                                                                let seconddateobj = {
                                                                    deliverydate: after3monthdate,
                                                                    deliverytimestamp: after3monthtimestamp,
                                                                    fullfill_status: 'pending'
                                                                };
                                                                finalarray.push(seconddateobj);
                                                                deliver_timestamp = after3monthtimestamp;
                                                            }
                                                            // let startDate = new Date(parseInt(deliver_timestamp));
                                                            // let after3monthdate = new Date(startDate.getFullYear(), startDate.getMonth() + planData.delivery_month, 1);
                                                            // let after3monthtimestamp = after3monthdate.getTime();
                                                            // let seconddateobj = {
                                                            //     seconddeliverydate: after3monthdate,
                                                            //     deliverytimestamp: after3monthtimestamp,
                                                            //     fullfill_status: 'pending'
                                                            // };
                                                            // finalarray.push(seconddateobj);
                                                            // let nextstartDate = new Date(parseInt(after3monthtimestamp));
                                                            // let next3monthdate = new Date(nextstartDate.getFullYear(), nextstartDate.getMonth() + planData.delivery_month, 1);
                                                            // let next3monthtimestamp = next3monthdate.getTime();
                                                            // let thirddateobj = {
                                                            //     thirddeliverydate: next3monthdate,
                                                            //     deliverytimestamp: next3monthtimestamp,
                                                            //     fullfill_status: 'pending'
                                                            // };
                                                            // finalarray.push(thirddateobj);
                                                            // let nextDate = new Date(parseInt(next3monthtimestamp));
                                                            // let nextmonthdate = new Date(nextDate.getFullYear(), nextDate.getMonth() + planData.delivery_month, 1);
                                                            // let nextmonthtimestamp = nextmonthdate.getTime();
                                                            // let fourthdateobj = {
                                                            //     fourthdeliverydate: nextmonthdate,
                                                            //     deliverytimestamp: nextmonthtimestamp,
                                                            //     fullfill_status: 'pending'
                                                            // };
                                                            // finalarray.push(fourthdateobj);
                                                            let obj = {
                                                                orderid: planId,
                                                                paidamount: parseFloat(paidamount),
                                                                currency: userData.base_currency,
                                                                planid: new mongoose.Types.ObjectId(planid),
                                                                quantity: planData.quantity,
                                                                addressid: new mongoose.Types.ObjectId(addressid),
                                                                paymentid: paymentid,
                                                                order_from : order_from,
                                                                orderAt: new Date(),
                                                                orderAtTimestamp: parseInt(Date.now() + 19800000),
                                                                delivery: finalarray,
                                                                status: 'paid',
                                                                createdBy: new mongoose.Types.ObjectId(userData._id),
                                                                updatedBy: new mongoose.Types.ObjectId(userData._id)
                                                            };
                                                            let newplanData = await primary.model(constants.MODELS.plans, planModel).create(obj);
                                                            let finalplanData = await primary.model(constants.MODELS.plans, planModel).findById(newplanData._id).populate({ path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel) }).lean();
                                                            let mailTransporter = nodemailer.createTransport({
                                                                service: 'gmail',
                                                                auth: {
                                                                    user: process.env.EMAIL,
                                                                    pass: process.env.PASSWORD
                                                                }
                                                            });
                                                            let mailDetails = {
                                                                from: process.env.EMAIL,
                                                                to: process.env.ORDER_NOTIFICATION_EMAIL,
                                                                subject: 'New Plan Placed By User',
                                                                text: `Plan MongoID : ${newplanData._id.toString()} - planId : ${planId} - deliverAt : ${deliverAt}`
                                                            };
                                                            mailTransporter.sendMail(mailDetails, function (error, data) {
                                                                if (error) {
                                                                    return responseManager.onError(error, res);
                                                                } else {
                                                                    let plan_mailDetails = {
                                                                        from: process.env.EMAIL,
                                                                        to: process.env.ORDER_NOTIFICATION_EMAIL2,
                                                                        subject: 'New Plan Placed By User',
                                                                        text: `Plan MongoID : ${newplanData._id.toString()} - planId : ${planId} - deliverAt : ${deliverAt}`
                                                                    };
                                                                    mailTransporter.sendMail(plan_mailDetails, function (error, data) {
                                                                        return responseManager.onSuccess('Plan buy successfully...', finalplanData, res);
                                                                    });
                                                                }
                                                            });
                                                        }
                                                    } else {
                                                        return responseManager.badrequest({ message: 'Invalid payment amount...!' }, res);
                                                    }
                                                } else {
                                                    return responseManager.badrequest({ message: 'Invalid payment details...!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Invalid payment details...!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Invalid razorpay signature...!' }, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Invalid razorpay orderid...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Invalid payment id...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid plan id...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid address id...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid order from details...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid address id...!' }, res);
                }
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