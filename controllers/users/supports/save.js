const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const supportModel = require('../../../models/supports.model');
const awsCloud = require('../../../utilities/aws');
const allowedContentTypes = require('../../../utilities/content-types');
exports.save = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    const { name, email, subject, message } = req.body;
    if (name && name.trim() != '' && name != null) {
        if (email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
            if (subject && subject.trim() != '' && subject != undefined) {
                if (message && message.trim() != '' && message != undefined) {
                    if (req.file) {
                        if (req.file.mimetype) {
                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                    awsCloud.saveToS3(req.file.buffer, 'supports', req.file.mimetype, 'supportfile').then((result) => {
                                        (async () => {
                                            let obj = {
                                                name: name,
                                                email: email,
                                                subject: subject,
                                                message: message,
                                                file: result.data.Key,
                                                filetype : 'image',
                                                timestamp: Date.now()
                                            };
                                            let supportsData = await primary.model(constants.MODELS.supports, supportModel).create(obj);
                                            return responseManager.onSuccess('Support save successfully...', supportsData, res);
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
                                    awsCloud.saveToS3(req.file.buffer, 'supports', req.file.mimetype, 'supportfile').then((result) => {
                                        (async () => {
                                            let obj = {
                                                name: name,
                                                email: email,
                                                subject: subject,
                                                message: message,
                                                file: result.data.Key,
                                                filetype : 'video',
                                                timestamp: Date.now()
                                            };
                                            let supportsData = await primary.model(constants.MODELS.supports, supportModel).create(obj);
                                            return responseManager.onSuccess('Support save successfully...', supportsData, res);
                                        })().catch((error) => { return responseManager.onError(error, res); });
                                    }).catch((error) => {
                                        return responseManager.onError(error, res);
                                    });
                                } else {
                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Please upload valid file for supports, allowed files are photos or videos...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Please upload valid file...!' }, res);
                        }
                    } else {
                        let obj = {
                            name: name,
                            email: email,
                            subject: subject,
                            message: message,
                            file: '',
                            filetype : '',
                            timestamp: Date.now()
                        };
                        let supportsData = await primary.model(constants.MODELS.supports, supportModel).create(obj);
                        return responseManager.onSuccess('Support save successfully...', supportsData, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid message...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid subject...!' }, res);
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid email...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid name...!' }, res);
    }
}