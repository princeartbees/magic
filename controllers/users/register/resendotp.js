const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const helper = require('../../../utilities/helper');
const userModel = require('../../../models/users.model');
const nodemailer = require('nodemailer');
const unirest = require("unirest");
exports.resendotp = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { email_or_mobile } = req.body;
    var mobileregExp = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (email_or_mobile && email_or_mobile.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email_or_mobile)) {
        let checkExist = await primary.model(constants.MODELS.users, userModel).findOne({ email: email_or_mobile, fake: { $ne: true } }).lean();
        if (checkExist && checkExist != null && checkExist.status === true) {
            let otp = await helper.generateotp(6);
            let obj = {
                lastsentotp: otp,
                lastsentotptimestamp: Date.now()
            };
            await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(checkExist._id, obj);
            let mailTransporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL,
                    pass: process.env.PASSWORD
                }
            });
            let mailDetails = {
                from: process.env.EMAIL,
                to: email_or_mobile,
                subject: 'OTP for registration',
                text: `Your OTP for registration is: ${otp}`
            };
            mailTransporter.sendMail(mailDetails, function (error, data) {
                if (error) {
                    return responseManager.onError(error, res);
                } else {
                    return responseManager.onSuccess('Otp send successfully...', { isotpsend: true }, res);
                }
            });
        } else {
            return responseManager.badrequest({ message: 'User not exist...!' }, res);
        }
    } else if (email_or_mobile && email_or_mobile.trim() != '' && email_or_mobile.match(mobileregExp)) {
        let checkExist = await primary.model(constants.MODELS.users, userModel).findOne({ mobile: email_or_mobile, fake: { $ne: true } }).lean();
        if (checkExist && checkExist != null && checkExist.status === true) {
            let otp = await helper.generateotp(6);
            let obj = {
                lastsentotp: otp,
                lastsentotptimestamp: Date.now()
            };
            await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(checkExist._id, obj);
            var request = unirest("POST", process.env.FAST2SMS_URI);
            request.headers({ "authorization": process.env.FAST2SMS_API_KEY });
            request.form({
                "sender_id": process.env.FAST2SMS_SENDER_ID,
                "message": process.env.FAST2SMS_MESSAGE_ID,
                "variables_values": otp,
                "route": process.env.FAST2SMS_ROUT,
                "numbers": email_or_mobile,
            });
            request.end(function (response) {
                if (response.error) console.log(response.error);
            });
            return responseManager.onSuccess('Otp send successfully...', { isotpsend: true }, res);
        } else {
            return responseManager.badrequest({ message: 'User not exist...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid email or mobile to resend otp...!' }, res);
    }
};