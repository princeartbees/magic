const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const gallaryModel = require('../../../models/gallaries.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
exports.saveGallaryData = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { gallaryid, title, description } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (title && title.trim() != '' && title != null) {
                if (gallaryid && gallaryid != null && mongoose.Types.ObjectId.isValid(gallaryid)) {
                    if (req.file) {
                        if (req.file.mimetype) {
                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'gallaries').then((result) => {
                                        (async () => {
                                            let obj = {
                                                title: title.trim(),
                                                description: (description && description.trim() != '') ? description : '',
                                                media: result.data.Key,
                                                mediatype: 'image',
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                            };
                                            await primary.model(constants.MODELS.gallaries, gallaryModel).findByIdAndUpdate(gallaryid, obj);
                                            let updatedgallarydata = await primary.model(constants.MODELS.gallaries, gallaryModel).findById(gallaryid).lean();
                                            return responseManager.onSuccess('Gallary data updated successfully...', updatedgallarydata, res);
                                        })().catch((error) => { return responseManager.onError(error, res); });
                                    }).catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                }else{
                                    return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
                                }
                            } else if (allowedContentTypes.videoarray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO) {
                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'gallaries').then((result) => {
                                        (async () => {
                                            let obj = {
                                                title: title.trim(),
                                                description: (description && description.trim() != '') ? description : '',
                                                media: result.data.Key,
                                                mediatype: 'video',
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                            };
                                            await primary.model(constants.MODELS.gallaries, gallaryModel).findByIdAndUpdate(gallaryid, obj);
                                            let updatedgallarydata = await primary.model(constants.MODELS.gallaries, gallaryModel).findById(gallaryid).lean();
                                            return responseManager.onSuccess('Gallary data updated successfully...', updatedgallarydata, res);
                                        })().catch((error) => { return responseManager.onError(error, res); });
                                    }).catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                }else{
                                    return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_VIDEO+'MB, please try again...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Please upload valid file for gallary, allowed files are photos or videos...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Please upload valid file to update gallary data...!' }, res);
                        }
                    } else {
                        let obj = {
                            title: title.trim(),
                            description: (description && description.trim() != '') ? description : '',
                            updatedBy: new mongoose.Types.ObjectId(adminData._id),
                        };
                        await primary.model(constants.MODELS.gallaries, gallaryModel).findByIdAndUpdate(gallaryid, obj);
                        let updatedgallarydata = await primary.model(constants.MODELS.gallaries, gallaryModel).findById(gallaryid).lean();
                        return responseManager.onSuccess('Gallary data updated successfully...', updatedgallarydata, res);
                    }
                } else {
                    if (req.file) {
                        if (req.file.mimetype) {
                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'gallaries').then((result) => {
                                        (async () => {
                                            let obj = {
                                                title: title.trim(),
                                                description: (description && description.trim() != '') ? description : '',
                                                status: true,
                                                media: result.data.Key,
                                                mediatype: 'image',
                                                createBy: new mongoose.Types.ObjectId(adminData._id),
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                            };
                                            let GallaryData = await primary.model(constants.MODELS.gallaries, gallaryModel).create(obj);
                                            return responseManager.onSuccess('Gallary added successfully...', GallaryData, res);
                                        })().catch((error) => { return responseManager.onError(error, res); });
                                    }).catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                }else{
                                    return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
                                }
                            } else if (allowedContentTypes.videoarray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO) {
                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'gallaries').then((result) => {
                                        (async () => {
                                            let obj = {
                                                title: title.trim(),
                                                description: (description && description.trim() != '') ? description : '',
                                                status: true,
                                                media: result.data.Key,
                                                mediatype: 'video',
                                                createBy: new mongoose.Types.ObjectId(adminData._id),
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                            };
                                            let GallaryData = await primary.model(constants.MODELS.gallaries, gallaryModel).create(obj);
                                            return responseManager.onSuccess('Gallary added successfully...', GallaryData, res);
                                        })().catch((error) => { return responseManager.onError(error, res); });
                                    }).catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                }else{
                                    return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_VIDEO+'MB, please try again...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Please upload valid file for gallary, allowed files are photos or videos...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Please upload gallary file...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Please upload gallary file...!' }, res);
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