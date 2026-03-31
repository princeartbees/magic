const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const advertisingModel = require('../../../models/advertising.model');
const awsCloud = require('../../../utilities/aws');
const allowedContentTypes = require('../../../utilities/content-types');
const async = require('async');
exports.saveCtrl = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { advertisingid, pageids } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (advertisingid && advertisingid.trim() != '' && advertisingid != null && mongoose.Types.ObjectId.isValid(advertisingid)) {
                let checkExist = await primary.model(constants.MODELS.advertisings, advertisingModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(advertisingid) }, advertisingpage: { $elemMatch: { pageid: { $in: pageids } } } }).lean();
                if (checkExist == null) {
                    let advertisingpageids = [];
                    pageids.forEach(element => {
                        let obj = {
                            pageid : new mongoose.Types.ObjectId(element)
                        }
                        advertisingpageids.push(obj);
                    });
                    if (req.file) {
                        if (req.file.mimetype) {
                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'advertising').then((result) => {
                                        (async () => {
                                            let obj = {
                                                advertisingpage: advertisingpageids,
                                                media: result.data.Key,
                                                mediatype: 'image',
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                            };
                                            await primary.model(constants.MODELS.advertisings, advertisingModel).findByIdAndUpdate(advertisingid,obj);
                                            let updatedData = await primary.model(constants.MODELS.advertisings, advertisingModel).findById(advertisingid).lean();
                                            return responseManager.onSuccess('Advertising data updated successfully...', updatedData, res);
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
                                        awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'advertising').then((result) => {
                                            (async () => {
                                                let obj = {
                                                    advertisingpage: advertisingpageids,
                                                    media: result.data.Key,
                                                    mediatype: 'video',
                                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                };
                                                await primary.model(constants.MODELS.advertisings, advertisingModel).findByIdAndUpdate(advertisingid,obj);
                                            let updatedData = await primary.model(constants.MODELS.advertisings, advertisingModel).findById(advertisingid).lean();
                                            return responseManager.onSuccess('Advertising data updated successfully...', updatedData, res);
                                            })().catch((error) => { return responseManager.onError(error, res); });
                                        }).catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    } else {
                                        awsCloud.saveToS3Multipart(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'advertising').then((result) => {
                                            (async () => {
                                                let obj = {
                                                    advertisingpage: advertisingpageids,
                                                    media: result.data.Key,
                                                    mediatype: 'video',
                                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                };
                                                await primary.model(constants.MODELS.advertisings, advertisingModel).findByIdAndUpdate(advertisingid,obj);
                                                let updatedData = await primary.model(constants.MODELS.advertisings, advertisingModel).findById(advertisingid).lean();
                                                return responseManager.onSuccess('Advertising data updated successfully...', updatedData, res);
                                            })().catch((error) => { return responseManager.onError(error, res); });
                                        }).catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Please upload valid file for advertising, allowed files are photos or videos...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Please upload valid file...!' }, res);
                        }
                    } else {
                        let obj = {
                            advertisingpage: advertisingpageids,
                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                        };
                        await primary.model(constants.MODELS.advertisings, advertisingModel).findByIdAndUpdate(advertisingid,obj);
                       let updatedData = await primary.model(constants.MODELS.advertisings, advertisingModel).findById(advertisingid).lean();
                       return responseManager.onSuccess('Advertising data updated successfully...', updatedData, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Page already exist with advertise...!' }, res);
                }
            } else {
                let checkExist = await primary.model(constants.MODELS.advertisings, advertisingModel).findOne({ advertisingpage: { $elemMatch: { pageid: { $in: pageids } } } }).lean();
                if (checkExist == null) {
                    let advertisingpageids = [];
                    pageids.forEach(element => {
                        let obj = {
                            pageid : new mongoose.Types.ObjectId(element)
                        }
                        advertisingpageids.push(obj);
                    });
                    if (req.file) {
                        if (req.file.mimetype) {
                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'advertising').then((result) => {
                                        (async () => {
                                            let obj = {
                                                advertisingpage: advertisingpageids,
                                                media: result.data.Key,
                                                mediatype: 'image',
                                                createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                            };
                                            let advertisingData = await primary.model(constants.MODELS.advertisings, advertisingModel).create(obj);
                                            return responseManager.onSuccess('Advertise added successfully...', advertisingData, res);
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
                                        awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'advertising').then((result) => {
                                            (async () => {
                                                let obj = {
                                                    advertisingpage: advertisingpageids,
                                                    media: result.data.Key,
                                                    mediatype: 'video',
                                                    createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                };
                                                let advertisingData = await primary.model(constants.MODELS.advertisings, advertisingModel).create(obj);
                                                return responseManager.onSuccess('Advertise added successfully...', advertisingData, res);
                                            })().catch((error) => { return responseManager.onError(error, res); });
                                        }).catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    } else {
                                        awsCloud.saveToS3Multipart(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'advertising').then((result) => {
                                            (async () => {
                                                let obj = {
                                                    advertisingpage: advertisingpageids,
                                                    media: result.data.Key,
                                                    mediatype: 'video',
                                                    createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                };
                                                let advertisingData = await primary.model(constants.MODELS.advertisings, advertisingModel).create(obj);
                                                return responseManager.onSuccess('Advertise added successfully...', advertisingData, res);
                                            })().catch((error) => { return responseManager.onError(error, res); });
                                        }).catch((error) => {
                                            return responseManager.onError(error, res);
                                        });
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Please upload valid file for advertising, allowed files are photos or videos...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Please upload valid file...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Please select image or video for advertising...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Page already exist with advertise...!' }, res);
                }
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}