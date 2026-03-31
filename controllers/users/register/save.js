const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const helper = require('../../../utilities/helper');
const userModel = require('../../../models/users.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
const nodemailer = require('nodemailer');
const unirest = require("unirest");
exports.saveUser = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { profile, fullname, email, mobile, country_code, country_wise_contact, currency, fcm_token, user_from } = req.body;
    if (fullname && fullname.trim() != '' && fullname != null) {
        if (email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
            if (user_from && user_from.trim() != '' && user_from != null && user_from != undefined && (user_from == 'Web' || user_from == 'Mobile')) {
                if (currency && currency != null && (currency === 'INR' || currency === 'USD')) {
                    if (mobile && mobile.trim() != '' && mobile != null) {
                        if (country_code && country_code.trim() != '' && country_code != null) {
                            let otp = await helper.generateotp(6);
                            let primary = mongoConnection.useDb(constants.DEFAULT_DB);
                            let userData = await primary.model(constants.MODELS.users, userModel).findOne(
                                {
                                    $or: [
                                        { email: email },
                                        { mobile: mobile }
                                    ],
                                    fake: { $ne: true }
                                }
                            ).lean();
                            if (userData && userData != null && userData.status === false) {
                                return responseManager.unauthorisedRequest(res);
                            }
                            if (userData == null) {
                                let obj = {
                                    profile_pic: (profile && profile.trim() != '') ? profile : '',
                                    fullname: fullname,
                                    email: email,
                                    mobile: mobile,
                                    country_code: country_code,
                                    country_wise_contact: (country_wise_contact && Object.keys(country_wise_contact).length > 0) ? country_wise_contact : {},
                                    base_currency: currency,
                                    user_from: user_from,
                                    fcm_token: (fcm_token && fcm_token.trim() != '') ? fcm_token : '',
                                    lastsentotp: otp,
                                    lastsentotptimestamp: Date.now(),
                                    email_verified: false,
                                    createdAtTimestamps: Date.now()
                                };
                                await primary.model(constants.MODELS.users, userModel).create(obj);
                                var request = unirest("POST", process.env.FAST2SMS_URI);
                                request.headers({ "authorization": process.env.FAST2SMS_API_KEY });
                                request.form({
                                    "sender_id": process.env.FAST2SMS_SENDER_ID,
                                    "message": process.env.FAST2SMS_MESSAGE_ID,
                                    "variables_values": otp,
                                    "route": process.env.FAST2SMS_ROUT,
                                    "numbers": mobile,
                                });
                                request.end(function (response) {
                                    if (response.error) console.log(response.error);
                                });
                                return responseManager.onSuccess('Otp send successfully...', { isotpsend: true }, res);
                            } else if (userData && userData.email_verified === false) {
                                let obj = {
                                    profile_pic: (profile && profile.trim() != '') ? profile : '',
                                    fullname: fullname,
                                    mobile: mobile,
                                    country_code: country_code,
                                    country_wise_contact: (country_wise_contact && Object.keys(country_wise_contact).length > 0) ? country_wise_contact : {},
                                    base_currency: currency,
                                    user_from: user_from,
                                    fcm_token: (fcm_token && fcm_token.trim() != '') ? fcm_token : '',
                                    lastsentotp: otp,
                                    lastsentotptimestamp: Date.now(),
                                    email_verified: false,
                                    createdAtTimestamps: Date.now()
                                };
                                await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
                                var request = unirest("POST", process.env.FAST2SMS_URI);
                                request.headers({ "authorization": process.env.FAST2SMS_API_KEY });
                                request.form({
                                    "sender_id": process.env.FAST2SMS_SENDER_ID,
                                    "message": process.env.FAST2SMS_MESSAGE_ID,
                                    "variables_values": otp,
                                    "route": process.env.FAST2SMS_ROUT,
                                    "numbers": mobile,
                                });
                                request.end(function (response) {
                                    if (response.error) console.log(response.error);
                                });
                                return responseManager.onSuccess('Otp send successfully...', { isotpsend: true }, res);
                            } else {
                                return responseManager.badrequest({ message: 'Your account already exist, please login...!' }, res);
                            }
                            // } else if (userData && userData.pin && userData.pin.trim() != '') {
                            //     return responseManager.badrequest({ message: 'Your account already exist, please login...!' }, res);
                            // } else if (userData && userData.pin == '') {
                            //     return responseManager.onSuccess('You have not set pin, please set your pin', { pinset: false, isotpsend: false }, res);
                            // }
                            // let mailTransporter = nodemailer.createTransport({
                            //     service: 'gmail',
                            //     auth: {
                            //         user: process.env.EMAIL,
                            //         pass: process.env.PASSWORD
                            //     }
                            // });
                            // let mailDetails = {
                            //     from: process.env.EMAIL,
                            //     to: email,
                            //     subject: 'OTP for registration',
                            //     text: `Your OTP for registration is: ${otp}`
                            // };
                            // mailTransporter.sendMail(mailDetails, function (error, data) {
                            //     if (error) {
                            //         return responseManager.onError(error, res);
                            //     } else {
                            //         return responseManager.onSuccess('Otp send successfully...', { isotpsend: true }, res);
                            //     }
                            // });
                        } else {
                            return responseManager.badrequest({ message: 'Invalid country_code...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid mobile number...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid currency...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid user from details...!' }, res);
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid email...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid fullname...!' }, res);
    }
}