const { admin } = require('../../../config/firebaseadmin');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const helper = require('../../../utilities/helper');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const couponModel = require('../../../models/coupons.model');
const nodemailer = require('nodemailer');
const unirest = require("unirest");
// exports.login = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     const { emailormobile, pin, fcm_token} = req.body;
//     if (emailormobile && emailormobile.trim() != '' && emailormobile != null) {
//         if (pin && pin.trim() != '' && pin != null && pin.length === 4) {
//             let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//             let userData = await primary.model(constants.MODELS.users, userModel).findOne(
//                 {
//                     $or: [
//                         { email: emailormobile },
//                         { mobile: emailormobile }
//                     ],
//                     fake : {$ne : true}
//                 }
//             ).lean();
//             if (userData && userData != null) {
//                 if(userData.status === true){
//                     if(userData.pin && userData.pin.trim() != '' && userData.pin != null){
//                         let decPin = await helper.PasswordDecryptor(userData.pin);
//                         if (pin == decPin) {
//                             let Timestamp = Date.now();
//                             let currentTimestamp = parseInt(Timestamp + 19800000);
//                             let coupon_code;
//                             if(userData.base_currency && userData.base_currency === 'INR'){
//                                 let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({currency : 'INR', status : true, endtime: { $gte: currentTimestamp }}).select('coupon_code').lean();
//                                 coupon_code = (couponData && couponData.coupon_code && couponData.coupon_code.trim() != '') ? couponData.coupon_code : '';
//                             }else if(userData.base_currency && userData.base_currency === 'USD'){
//                                 let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({currency : 'USD', status : true, endtime: { $gte: currentTimestamp }}).select('coupon_code').lean();
//                                 coupon_code = (couponData && couponData.coupon_code && couponData.coupon_code.trim() != '') ? couponData.coupon_code : '';
//                             }else{
//                                 let couponData = await primary.model(constants.MODELS.coupon, couponModel).findOne({currency : 'INR', status : true, endtime: { $gte: currentTimestamp }}).select('coupon_code').lean();
//                                 coupon_code = (couponData && couponData.coupon_code && couponData.coupon_code.trim() != '') ? couponData.coupon_code : '';
//                             }
//                             if(fcm_token && fcm_token.trim() != ''){
//                                 await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, {fcm_token : fcm_token});
//                             }
//                             let accessToken = await helper.generateAccessToken({ userId: userData._id.toString() });
//                             return responseManager.onSuccess('User login successfully...', { accessToken: accessToken, coupon_code : coupon_code }, res);
//                         } else {
//                             return responseManager.badrequest({ message: 'Invalid pin to login...!' }, res);
//                         }
//                     }else{
//                         return responseManager.badrequest({ message: 'You have not set pin, please set your pin...!' }, res);
//                     }
//                 }else{
//                     return responseManager.unauthorisedRequest(res);
//                 }
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid email or mobile to login...!' }, res);
//             }
//         } else {
//             return responseManager.badrequest({ message: 'Invalid pin to login...!' }, res);
//         }
//     } else {
//         return responseManager.badrequest({ message: 'Invalid email or mobile to login...!' }, res);
//     }
// }
exports.login = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { emailormobile, fcm_token } = req.body;
    if (emailormobile && emailormobile.trim() != '' && emailormobile != null) {
        var mobileregExp = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findOne(
            {
                $or: [
                    { email: emailormobile },
                    { mobile: emailormobile }
                ],
                fake: { $ne: true }
            }
        ).lean();
        if (userData && userData != null) {
            if (userData.status === true) {
                if (fcm_token && fcm_token.trim() != '') {
                    await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, { fcm_token: fcm_token });
                }
                let otp = await helper.generateotp(6);
                let obj = {
                    lastsentotp: otp,
                    lastsentotptimestamp: Date.now()
                };
                await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
                if (emailormobile && emailormobile.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(emailormobile)) {
                    let mailTransporter = nodemailer.createTransport({
                        service: 'gmail',
                        auth: {
                            user: process.env.EMAIL,
                            pass: process.env.PASSWORD
                        }
                    });
                    let mailDetails = {
                        from: process.env.EMAIL,
                        to: emailormobile,
                        subject: 'OTP for Login',
                        text: `Your OTP for Login is: ${otp}`
                    };
                    mailTransporter.sendMail(mailDetails, function (error, data) {
                        if (error) {
                            return responseManager.onError(error, res);
                        } else {
                            return responseManager.onSuccess('Otp send successfully...', { isotpsend: true }, res);
                        }
                    });
                } else if (emailormobile && emailormobile.trim() != '' && emailormobile.match(mobileregExp)) {
                    var request = unirest("POST", process.env.FAST2SMS_URI);
                    request.headers({ "authorization": process.env.FAST2SMS_API_KEY });
                    request.form({
                        "sender_id": process.env.FAST2SMS_SENDER_ID,
                        "message": process.env.FAST2SMS_MESSAGE_ID,
                        "variables_values": otp,
                        "route": process.env.FAST2SMS_ROUT,
                        "numbers": emailormobile,
                    });
                    request.end(function (response) {
                        if (response.error) console.log(response.error);
                    });
                    return responseManager.onSuccess('Otp send successfully...', { isotpsend: true }, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid email or mobile to login...!' }, res);
                }
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid email or mobile to login...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid email or mobile to login...!' }, res);
    }
}