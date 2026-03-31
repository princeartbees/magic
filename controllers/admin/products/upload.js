const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
const async = require('async');
exports.uploadSingle = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (req.file) {
                if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                    let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                    if (sizeOfImageInMB <= 5) {
                        awsCloud.saveToS3(req.file.buffer, 'products', req.file.mimetype, 'Image').then((result) => {
                            let Data = {
                                imagePath: result.data.Key
                            };
                            return responseManager.onSuccess('Banner Image upload successfully...', Data, res);
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    } else {
                        awsCloud.saveToS3Multipart(req.file.buffer, 'products', req.file.mimetype, 'Image').then((result) => {
                            let Data = {
                                imagePath: result.data.Key
                            };
                            return responseManager.onSuccess('File uploaded successfully...', Data, res);
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }
                } else {
                    return responseManager.badrequest({ message: 'Only image file upload...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Error occur while upload file' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.productflowimageupload = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (req.file) {
                if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                    let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                    if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                        awsCloud.saveToS3(req.file.buffer, 'products', req.file.mimetype, 'productflowimages').then((result) => {
                            let Data = {
                                imagePath: result.data.Key
                            };
                            return responseManager.onSuccess('Product flow Image upload successfully...', Data, res);
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    }else{
                        return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Only image file upload...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Please select file...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.multiple = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (req.files) {
                let uploadpaths = [];
                async.forEachSeries(req.files, (file, next_file) => {
                    if (allowedContentTypes.imagearray.includes(file.mimetype)) {
                        let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
                        if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE){
                            if (sizeOfImageInMB <= 5) {
                                awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
                                    let obj = {
                                        path: result.data.Key,
                                        type : 'image'
                                    };
                                    uploadpaths.push(obj);
                                    next_file();
                                }).catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            } else {
                                awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'Image').then((result) => {
                                    let obj = {
                                        path: result.data.Key,
                                        type : 'image'
                                    };
                                    uploadpaths.push(obj);
                                    next_file();
                                }).catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }
                        }else{
                            return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
                        }
                    } else if(allowedContentTypes.videoarray.includes(file.mimetype)){
                        let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
                        if(sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO){
                            if (sizeOfImageInMB <= 5) {
                                awsCloud.saveToS3(file.buffer, 'products', file.mimetype, 'video').then((result) => {
                                    let obj = {
                                        path: result.data.Key,
                                        type : 'video'
                                    };
                                    uploadpaths.push(obj);
                                    next_file();
                                }).catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            } else {
                                awsCloud.saveToS3Multipart(file.buffer, 'products', file.mimetype, 'video').then((result) => {
                                    let obj = {
                                        path: result.data.Key,
                                        type : 'video'
                                    };
                                    uploadpaths.push(obj);
                                    next_file();
                                }).catch((error) => {
                                    return responseManager.onError(error, res);
                                });
                            }
                        }else{
                            return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_VIDEO+'MB, please try again...!' }, res);
                        }
                    }else{
                        return responseManager.badrequest({message : 'Only image or video file allow...!'}, res);
                    }
                }, () => {
                    return responseManager.onSuccess('Files uploaded successfully...', uploadpaths, res);
                });
            } else {
                return responseManager.badrequest({ message: 'Error occur while upload file' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}