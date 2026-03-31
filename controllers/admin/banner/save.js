const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const awsCloud = require('../../../utilities/aws');
const allowedContentTypes = require('../../../utilities/content-types');
const bannerModel = require('../../../models/banner.model');
const firebaseHelper = require('../../../config/firebaseadmin');
const usersModel = require('../../../models/users.model');
const notificationModel = require('../../../models/notifications.model');
const mongoose = require('mongoose');
const async = require('async');
exports.saveBanner = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { bannerid, title, description, variantid } = req.body;
    if (req.token.adminId && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (title && title.trim() != '' && title != null) {
                if (bannerid && bannerid.trim() != '' && bannerid != null && mongoose.Types.ObjectId.isValid(bannerid)) {
                    if (req.file) {
                        if (req.file.mimetype) {
                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'banner').then((result) => {
                                        (async () => {
                                            let obj = {
                                                title: title,
                                                banner: result.data.Key,
                                                bannertype: 'image',
                                                description: (description && description.trim() != '') ? description : '',
                                                variantid: (variantid && Array.isArray(variantid) && variantid.length > 0) ? variantid : [],
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                            };
                                            await primary.model(constants.MODELS.banners, bannerModel).findByIdAndUpdate(bannerid, obj);
                                            let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                                            return responseManager.onSuccess('Banner updated successfully...', bannerData, res);
                                        })().catch((error) => { return responseManager.onError(error, res); });
                                    }).catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                } else {
                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                                }
                            } else if (allowedContentTypes.videoarray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO) {
                                    if (sizeOfImageInMB <= 5) {
                                        awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'banner').then((result) => {
                                            (async () => {
                                                let obj = {
                                                    title: title,
                                                    banner: result.data.Key,
                                                    bannertype: 'video',
                                                    description: (description && description.trim() != '') ? description : '',
                                                    variantid: (variantid && Array.isArray(variantid) && variantid.length > 0) ? variantid : [],
                                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                };
                                                await primary.model(constants.MODELS.banners, bannerModel).findByIdAndUpdate(bannerid, obj);
                                                let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                                                return responseManager.onSuccess('Banner updated successfully...', bannerData, res);
                                            })().catch((error) => { return responseManager.onError(error, res); });
                                        }).catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    } else {
                                        awsCloud.saveToS3Multipart(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'banner').then((result) => {
                                            let obj = {
                                                title: title,
                                                banner: result.data.Key,
                                                bannertype: 'video',
                                                description: (description && description.trim() != '') ? description : '',
                                                variantid: (variantid && Array.isArray(variantid) && variantid.length > 0) ? variantid : [],
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                            };
                                            (async () => {
                                                await primary.model(constants.MODELS.banners, bannerModel).findByIdAndUpdate(bannerid, obj);
                                                let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                                                return responseManager.onSuccess('Banner updated successfully...', bannerData, res);
                                            })().catch((error) => {
                                                return responseManager.onError(error, res);
                                            });
                                        }).catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Please upload valid file for banner, allowed files are photos or videos...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Please select valid image or video for banner...!' }, res);
                        }
                    } else {
                        let obj = {
                            title: title,
                            description: (description && description.trim() != '') ? description : '',
                            variantid: (variantid && Array.isArray(variantid) && variantid.length > 0) ? variantid : [],
                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                        };
                        await primary.model(constants.MODELS.banners, bannerModel).findByIdAndUpdate(bannerid, obj);
                        let bannerData = await primary.model(constants.MODELS.banners, bannerModel).findById(bannerid).lean();
                        return responseManager.onSuccess('Banner updated successfully...', bannerData, res);
                    }
                } else {
                    if (req.file) {
                        if (req.file.mimetype) {
                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'banner').then((result) => {
                                        (async () => {
                                            let obj = {
                                                title: title,
                                                banner: result.data.Key,
                                                bannertype: 'image',
                                                description: (description && description.trim() != '') ? description : '',
                                                variantid: (variantid && Array.isArray(variantid) && variantid.length > 0) ? variantid : [],
                                                createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                            };
                                            let newBanner = await primary.model(constants.MODELS.banners, bannerModel).create(obj);
                                            let allusers = await primary.model(constants.MODELS.users, usersModel).find({ status: true, email_verified: true }).lean();
                                            if (allusers && allusers.length > 0) {
                                                async.forEachSeries(allusers, (user, next_user) => {
                                                    (async () => {
                                                        if (user.fcm_token && user.fcm_token != '' && user.fcm_token != null && user.fcm_token != undefined) {
                                                            let firebasepayload = {
                                                                token: user.fcm_token,
                                                                notification: {
                                                                    title: 'New Amazing Offer is now available for limited users lets grab it.',
                                                                    body: 'Hey ! New Amazing Offer is now available for limited users lets grab it.'
                                                                },
                                                                data: {
                                                                    click_action: 'FLUTTER_NOTIFICATION_CLICK',
                                                                    banner: obj.banner.toString(),
                                                                    fromid: req.token.adminId.toString(),
                                                                    toid: user._id.toString(),
                                                                    fromusername: "Magics Hair Care Admin",
                                                                    timestamp: Date.now().toString(),
                                                                    offerid: newBanner._id.toString(),
                                                                    type: 'onnewofferadd'
                                                                }
                                                            };
                                                            firebaseHelper.sendNotification(user.fcm_token, firebasepayload);
                                                            let notificationdata = {
                                                                from: new mongoose.Types.ObjectId(req.token.adminId),
                                                                to: new mongoose.Types.ObjectId(user._id),
                                                                title: 'New Amazing Offer is now available for limited users lets grab it.',
                                                                body: 'Hey ! New Amazing Offer is now available for limited users lets grab it.',
                                                                banner: obj.banner.toString(),
                                                                fromusername: "Magics Hair Care Admin",
                                                                timestamp: Date.now().toString(),
                                                                type: 'onnewofferadd',
                                                                offerid: new mongoose.Types.ObjectId(newBanner._id)
                                                            };
                                                            await primary.model(constants.MODELS.notifications, notificationModel).create(notificationdata);
                                                            next_user();
                                                        } else {
                                                            next_user();
                                                        }
                                                    })().catch((error) => { return responseManager.onError(error, res); });
                                                }, () => {
                                                    return responseManager.onSuccess('Banner added successfully...', newBanner, res);
                                                });
                                            } else {
                                                return responseManager.onSuccess('Banner added successfully...', newBanner, res);
                                            }
                                        })().catch((error) => { return responseManager.onError(error, res); });
                                    }).catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                } else {
                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                                }
                            } else if (allowedContentTypes.videoarray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO) {
                                    if (sizeOfImageInMB < 5) {
                                        awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'banner').then((result) => {
                                            (async () => {
                                                let obj = {
                                                    title: title,
                                                    banner: result.data.Key,
                                                    bannertype: 'video',
                                                    description: (description && description.trim() != '') ? description : '',
                                                    variantid: (variantid && Array.isArray(variantid) && variantid.length > 0) ? variantid : [],
                                                    createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                };
                                                let newBanner = await primary.model(constants.MODELS.banners, bannerModel).create(obj);
                                                let allusers = await primary.model(constants.MODELS.users, usersModel).find({ status: true, email_verified: true }).lean();
                                                if (allusers && allusers.length > 0) {
                                                    async.forEachSeries(allusers, (user, next_user) => {
                                                        (async () => {
                                                            if (user.fcm_token && user.fcm_token != '' && user.fcm_token != null && user.fcm_token != undefined) {
                                                                let firebasepayload = {
                                                                    token: user.fcm_token,
                                                                    notification: {
                                                                        title: 'New Amazing Offer is now available for limited users lets grab it.',
                                                                        body: 'Hey ! New Amazing Offer is now available for limited users lets grab it.'
                                                                    },
                                                                    data: {
                                                                        click_action: 'FLUTTER_NOTIFICATION_CLICK',
                                                                        banner: obj.banner.toString(),
                                                                        fromid: req.token.adminId.toString(),
                                                                        toid: user._id.toString(),
                                                                        fromusername: "Magics Hair Care Admin",
                                                                        timestamp: Date.now().toString(),
                                                                        offerid: newBanner._id.toString(),
                                                                        type: 'onnewofferadd'
                                                                    }
                                                                };
                                                                firebaseHelper.sendNotification(user.fcm_token, firebasepayload);
                                                                let notificationdata = {
                                                                    from: new mongoose.Types.ObjectId(req.token.adminId),
                                                                    to: new mongoose.Types.ObjectId(user._id),
                                                                    title: 'New Amazing Offer is now available for limited users lets grab it.',
                                                                    body: 'Hey ! New Amazing Offer is now available for limited users lets grab it.',
                                                                    banner: obj.banner.toString(),
                                                                    fromusername: "Magics Hair Care Admin",
                                                                    timestamp: Date.now().toString(),
                                                                    type: 'onnewofferadd',
                                                                    offerid: new mongoose.Types.ObjectId(newBanner._id)
                                                                };
                                                                await primary.model(constants.MODELS.notifications, notificationModel).create(notificationdata);
                                                                next_user();
                                                            } else {
                                                                next_user();
                                                            }
                                                        })().catch((error) => { return responseManager.onError(error, res); });
                                                    }, () => {
                                                        return responseManager.onSuccess('Banner added successfully...', newBanner, res);
                                                    });
                                                } else {
                                                    return responseManager.onSuccess('Banner added successfully...', newBanner, res);
                                                }
                                            })().catch((error) => { return responseManager.onError(error, res); });
                                        }).catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    } else {
                                        awsCloud.saveToS3Multipart(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'banner').then((result) => {
                                            let obj = {
                                                title: title,
                                                banner: result.data.Key,
                                                bannertype: 'video',
                                                description: (description && description.trim() != '') ? description : '',
                                                variantid: (variantid && Array.isArray(variantid) && variantid.length > 0) ? variantid : [],
                                                createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                            };
                                            (async () => {
                                                let newBanner = await primary.model(constants.MODELS.banners, bannerModel).create(obj);
                                                let allusers = await primary.model(constants.MODELS.users, usersModel).find({ status: true, email_verified: true }).lean();
                                                if (allusers && allusers.length > 0) {
                                                    async.forEachSeries(allusers, (user, next_user) => {
                                                        (async () => {
                                                            if (user.fcm_token && user.fcm_token != '' && user.fcm_token != null && user.fcm_token != undefined) {
                                                                let firebasepayload = {
                                                                    token: user.fcm_token,
                                                                    notification: {
                                                                        title: 'New Amazing Offer is now available for limited users lets grab it.',
                                                                        body: 'Hey ! New Amazing Offer is now available for limited users lets grab it.'
                                                                    },
                                                                    data: {
                                                                        click_action: 'FLUTTER_NOTIFICATION_CLICK',
                                                                        banner: obj.banner.toString(),
                                                                        fromid: req.token.adminId.toString(),
                                                                        toid: user._id.toString(),
                                                                        fromusername: "Magics Hair Care Admin",
                                                                        timestamp: Date.now().toString(),
                                                                        offerid: newBanner._id.toString(),
                                                                        type: 'onnewofferadd'
                                                                    }
                                                                };
                                                                firebaseHelper.sendNotification(user.fcm_token, firebasepayload);
                                                                let notificationdata = {
                                                                    from: new mongoose.Types.ObjectId(req.token.adminId),
                                                                    to: new mongoose.Types.ObjectId(user._id),
                                                                    title: 'New Amazing Offer is now available for limited users lets grab it.',
                                                                    body: 'Hey ! New Amazing Offer is now available for limited users lets grab it.',
                                                                    banner: obj.banner.toString(),
                                                                    fromusername: "Magics Hair Care Admin",
                                                                    timestamp: Date.now().toString(),
                                                                    type: 'onnewofferadd',
                                                                    offerid: new mongoose.Types.ObjectId(newBanner._id)
                                                                };
                                                                await primary.model(constants.MODELS.notifications, notificationModel).create(notificationdata);
                                                                next_user();
                                                            } else {
                                                                next_user();
                                                            }
                                                        })().catch((error) => { return responseManager.onError(error, res); });
                                                    }, () => {
                                                        return responseManager.onSuccess('Banner added successfully...', newBanner, res);
                                                    });
                                                } else {
                                                    return responseManager.onSuccess('Banner added successfully...', newBanner, res);
                                                }
                                            })().catch((error) => {
                                                return responseManager.onError(error, res);
                                            });
                                        }).catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Please upload valid file for banner, allowed files are photos or videos...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Please select valid image or video for banner...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Please select image or video for banner...!' }, res);
                    }
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid title...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}