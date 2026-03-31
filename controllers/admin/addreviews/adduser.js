const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const userModel = require('../../../models/users.model');
const helper = require('../../../utilities/helper');
const reviewModel = require('../../../models/reviews.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const allowContentType = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
const async = require('async');
exports.adduser = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { userid, profile_pic, fullname, email, country_code, country_wise_contact, mobile, gender, user_from } = req.body; //pin
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (fullname && fullname.trim() != '' && fullname != null) {
                if (email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
                    if (user_from && user_from.trim() != '' && user_from != null && user_from != undefined && (user_from == 'Web' || user_from == 'Mobile')) {
                        if (country_code && country_code.trim() != '') {
                            if (mobile && mobile.trim() != '') {
                                if (gender && gender.trim() != '') {
                                    if (userid && userid.trim() != '' && mongoose.Types.ObjectId.isValid(userid)) {
                                        let userData = await primary.model(constants.MODELS.users, userModel).findOne(
                                            {
                                                _id: { $ne: new mongoose.Types.ObjectId(userid) },
                                                $or: [
                                                    { email: email },
                                                    { mobile: mobile }
                                                ]
                                            }
                                        ).lean();
                                        if (userData == null) {
                                            let channelId = userid.toString() + '_' + mobile.toString();
                                            let obj = {
                                                profile_pic: (profile_pic && profile_pic.trim() != '') ? profile_pic : '',
                                                fullname: fullname,
                                                email: email,
                                                country_code: country_code,
                                                mobile: mobile,
                                                country_wise_contact: (country_wise_contact) ? country_wise_contact : {},
                                                base_currency: "INR",
                                                gender: gender,
                                                channel_id: channelId
                                            };
                                            await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userid, obj);
                                            return responseManager.onSuccess('User updated successfully...', 1, res);
                                        } else {
                                            return responseManager.badrequest({ message: 'Your account already exist, please login...!' }, res);
                                        }
                                    } else {
                                        // if (pin && pin.length == 4) {
                                        let userData = await primary.model(constants.MODELS.users, userModel).findOne(
                                            {
                                                $or: [
                                                    { email: email },
                                                    { mobile: mobile }
                                                ]
                                            }
                                        ).lean();
                                        if (userData == null) {
                                            // let enPassword = await helper.PasswordEncryptor(pin);
                                            let obj = {
                                                profile_pic: (profile_pic && profile_pic.trim() != '') ? profile_pic : '',
                                                fullname: fullname,
                                                email: email,
                                                country_code: country_code,
                                                mobile: mobile,
                                                country_wise_contact: (country_wise_contact) ? country_wise_contact : {},
                                                email_verified: true,
                                                user_from: user_from,
                                                is_profile_completed: true,
                                                status: true,
                                                createdAtTimestamps: Date.now(),
                                                base_currency: "INR",
                                                gender: gender,
                                                // pin: enPassword,
                                                fake: true
                                            };
                                            let newUser = await primary.model(constants.MODELS.users, userModel).create(obj);
                                            let channelId = newUser._id.toString() + '_' + newUser.mobile.toString();
                                            await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(newUser._id, { channel_id: channelId });
                                            return responseManager.onSuccess('User added successfully...', 1, res);
                                        } else {
                                            return responseManager.badrequest({ message: 'Your account already exist, please login...!' }, res);
                                        }
                                        // } else {
                                        //     return responseManager.badrequest({ message: 'Invalid pin, please enter 4 digits pin...!' }, res);
                                        // }
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Invalid gender...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid mobile...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid country_code...!' }, res);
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
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.uploadprofile = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (req.file) {
                if (req.file.mimetype) {
                    if (allowContentType.imagearray.includes(req.file.mimetype)) {
                        let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                        if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                            let uploadResult = await awsCloud.saveToS3(req.file.buffer, 'user', req.file.mimetype, 'profile');
                            if (uploadResult && uploadResult != null) {
                                let obj = {
                                    profile_pic: uploadResult.data.Key
                                };
                                return responseManager.onSuccess('User profile upload successfully...', obj, res);
                            } else {
                                return responseManager.badrequest({ message: 'An error occurred while completing the file upload ..!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Only image file allow..!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Please select valid file for profile..!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Please select Image...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.listreview = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { userid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (userid && mongoose.Types.ObjectId.isValid(userid)) {
                let reviewData = await primary.model(constants.MODELS.review, reviewModel).find({ createBy: new mongoose.Types.ObjectId(userid) }).populate({ path: 'variantid', model: primary.model(constants.MODELS.variant, variantModel) }).lean();
                let finalreviewData = [];
                async.forEachSeries(reviewData, (review, next_review) => {
                    (async () => {
                        let productData = await primary.model(constants.MODELS.product, productModel).findById(review.variantid.productId).lean();
                        review.variantid.productId = productData;
                        finalreviewData.push(review);
                        next_review();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Review list...', finalreviewData, res);
                });
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};