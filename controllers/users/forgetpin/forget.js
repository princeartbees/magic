let mongoConnection = require('../../../utilities/connection');
let constants = require('../../../utilities/constants');
let helper = require('../../../utilities/helper');
let responseManager = require('../../../utilities/responseManager');
let userModel = require('../../../models/users.model');
let nodemailer = require('nodemailer');
const unirest = require("unirest");
let mongoose = require('mongoose');
exports.forgotpin = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { email_or_mobile } = req.body;
    var mobileregExp = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (email_or_mobile && email_or_mobile.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email_or_mobile)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findOne({ email: email_or_mobile, fake: { $ne: true } }).lean();
        if (userData && userData != null) {
            if (userData.status === true) {
                let otp = await helper.generateotp(6);
                let obj = {
                    lastsentotp: otp,
                    lastsentotptimestamp: Date.now()
                };
                await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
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
                    subject: 'Forget pin OTP',
                    text: `Your OTP for forget pin is: ${otp}`
                };
                mailTransporter.sendMail(mailDetails, function (error, data) {
                    if (error) {
                        return responseManager.onError(error, res);
                    } else {
                        return responseManager.onSuccess('Otp send successfully...', 1, res);
                    }
                });
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            return responseManager.badrequest({ message: 'User not exist...!' }, res);
        }
    } else if (email_or_mobile && email_or_mobile.trim() != '' && email_or_mobile.match(mobileregExp)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findOne({ mobile: email_or_mobile, fake: { $ne: true } }).lean();
        if (userData && userData != null) {
            if (userData.status === true) {
                let otp = await helper.generateotp(6);
                let obj = {
                    lastsentotp: otp,
                    lastsentotptimestamp: Date.now()
                };
                await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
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
                return responseManager.onSuccess('Otp send successfully...', 1, res);
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            return responseManager.badrequest({ message: 'User not exist...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid email or mobile to forgot pin...!' }, res);
    }
};
exports.verificationotp = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { email_or_mobile, otp } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    var mobileregExp = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
    if (otp && otp.trim() != '' && otp.length === 6) {
        if (email_or_mobile && email_or_mobile.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email_or_mobile)) {
            let userData = await primary.model(constants.MODELS.users, userModel).findOne({ email: email_or_mobile, fake: { $ne: true } }).lean();
            if (userData && userData != null && userData.status === true) {
                if (userData && userData != null && userData.lastsentotp == otp) {
                    let otptimestamp = userData.lastsentotptimestamp;
                    otptimestamp = parseInt(otptimestamp + 300000);
                    let currentTimestamp = Date.now();
                    if (currentTimestamp <= otptimestamp) {
                        await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, { $set: { forgetpin_Verified: true } });
                        return responseManager.onSuccess('User forget pin verification successfully...', 1, res);
                    } else {
                        return responseManager.badrequest({ message: 'OTP is expired, Please provide valid OTP and try again' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid otp to forgot pin' }, res);
                }
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else if (email_or_mobile && email_or_mobile.trim() != '' && email_or_mobile.match(mobileregExp)) {
            let userData = await primary.model(constants.MODELS.users, userModel).findOne({ mobile: email_or_mobile, fake: { $ne: true } }).lean();
            if (userData && userData != null && userData.status === true) {
                if (userData && userData != null && userData.lastsentotp == otp) {
                    let otptimestamp = userData.lastsentotptimestamp;
                    otptimestamp = parseInt(otptimestamp + 300000);
                    let currentTimestamp = Date.now();
                    if (currentTimestamp <= otptimestamp) {
                        await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, { $set: { forgetpin_Verified: true } });
                        return responseManager.onSuccess('User forget pin verification successfully...', 1, res);
                    } else {
                        return responseManager.badrequest({ message: 'OTP is expired, Please provide valid OTP and try again' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid otp to forgot pin' }, res);
                }
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid email or mobile to forgot pin' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid otp to forgot pin' }, res);
    }
};
exports.resetpin = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { email_or_mobile, pin } = req.body;
    var mobileregExp = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (pin && pin.trim() != '' && pin.length === 4) {
        if (email_or_mobile && email_or_mobile.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email_or_mobile)) {
            let userData = await primary.model(constants.MODELS.users, userModel).findOne({ email: email_or_mobile, fake: { $ne: true } }).lean();
            if (userData && userData != null && userData.status === true) {
                if (userData && userData != null && userData.forgetpin_Verified && userData.forgetpin_Verified == true) {
                    pin = await helper.PasswordEncryptor(pin);
                    let obj = {
                        pin: pin,
                        $unset: {
                            forgetpin_Verified: true
                        }
                    };
                    await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
                    return responseManager.onSuccess('Pin change successfully...', 1, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid verification to reset pin' }, res);
                }
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else if (email_or_mobile && email_or_mobile.trim() != '' && email_or_mobile.match(mobileregExp)) {
            let userData = await primary.model(constants.MODELS.users, userModel).findOne({ mobile: email_or_mobile, fake: { $ne: true } }).lean();
            if (userData && userData != null && userData.status === true) {
                if (userData && userData != null && userData.forgetpin_Verified && userData.forgetpin_Verified == true) {
                    pin = await helper.PasswordEncryptor(pin);
                    let obj = {
                        pin: pin,
                        $unset: {
                            forgetpin_Verified: true
                        }
                    };
                    await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
                    return responseManager.onSuccess('Pin change successfully...', 1, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid verification to reset pin' }, res);
                }
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid email or mobile to reset pin' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid pin to reset...!' }, res);
    }
};
exports.changepin = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        const { pin, newpin } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null) {
            if (pin && pin.trim() != '' && pin != null && pin.length === 4) {
                if (newpin && newpin.trim() != '' && newpin != null && newpin.length === 4) {
                    let decoldpin = await helper.PasswordDecryptor(userData.pin);
                    if (decoldpin == pin) {
                        let encnewpin = await helper.PasswordEncryptor(newpin);
                        await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, { pin: encnewpin });
                        return responseManager.onSuccess('Pin change successfully...', 1, res);
                    } else {
                        return responseManager.badrequest({ message: 'Invalid old pin to chnage pin...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid new pin pin to chnage pin...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid old pin to chnage pin...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};