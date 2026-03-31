const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const helper = require('../../../utilities/helper');
const userModel = require('../../../models/users.model');
exports.otpverification = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { email_or_mobile, otp } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    var mobileregExp = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
    if (otp && otp.trim() != '' && otp.length === 6) {
        if (email_or_mobile && email_or_mobile.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email_or_mobile)) {
            let checkExist = await primary.model(constants.MODELS.users, userModel).findOne({ email: email_or_mobile, fake: { $ne: true } }).lean();
            if (checkExist && checkExist != null) {
                if (checkExist.status === true) {
                    if (checkExist.lastsentotp == otp) {
                        let otptimestamp = checkExist.lastsentotptimestamp;
                        otptimestamp = parseInt(otptimestamp + 300000);
                        let currentTimestamp = Date.now();
                        if (currentTimestamp <= otptimestamp) {
                            await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(checkExist._id, { email_verified: true });
                            let accessToken = await helper.generateAccessToken({ userId: checkExist._id.toString() });
                            return responseManager.onSuccess('User verification successfully...', { accessToken: accessToken }, res);
                        } else {
                            return responseManager.badrequest({ message: 'OTP is expired, Please provide valid OTP and try again' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid otp for verification...!' }, res);
                    }
                } else {
                    return responseManager.unauthorisedRequest(res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid email for verification...!' }, res);
            }
        } else if (email_or_mobile && email_or_mobile.trim() != '' && email_or_mobile.match(mobileregExp)) {
            let checkExist = await primary.model(constants.MODELS.users, userModel).findOne({ mobile: email_or_mobile, fake: { $ne: true } }).lean();
            if (checkExist && checkExist != null) {
                if (checkExist.status === true) {
                    if (checkExist.lastsentotp == otp) {
                        let otptimestamp = checkExist.lastsentotptimestamp;
                        otptimestamp = parseInt(otptimestamp + 300000);
                        let currentTimestamp = Date.now();
                        if (currentTimestamp <= otptimestamp) {
                            await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(checkExist._id, { email_verified: true });
                            let accessToken = await helper.generateAccessToken({ userId: checkExist._id.toString() });
                            return responseManager.onSuccess('User verification successfully...', { accessToken: accessToken }, res);
                        } else {
                            return responseManager.badrequest({ message: 'OTP is expired, Please provide valid OTP and try again' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid otp for verification...!' }, res);
                    }
                } else {
                    return responseManager.unauthorisedRequest(res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid email for verification...!' }, res);
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid email or mobile for verification...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid otp for verification...!' }, res);
    }
};