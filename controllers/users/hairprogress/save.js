const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const hairprogressModel = require('../../../models/hairprogresses.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
const mongoose = require('mongoose');
const async = require('async');
exports.savehairprogressdetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (req.file) {
                if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                    let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                    if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                        awsCloud.saveToS3(req.file.buffer, req.token.userId.toString(), req.file.mimetype, 'scalpie').then((result) => {
                            (async () => {
                                let obj = {
                                    userid : new mongoose.Types.ObjectId(req.token.userId),
                                    photo : result.data.Key,
                                    video : '',
                                    timestamp : Date.now()
                                };
                                let createdData = await primary.model(constants.MODELS.hairprogresses, hairprogressModel).create(obj);
                                return responseManager.onSuccess('Hair progress data saved successfully...', createdData, res);
                            })().catch((error) => { return responseManager.onError(error, res); });
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    } else {
                        return responseManager.badrequest({ message: `file must be less then or equal ${process.env.MAX_UPLOAD_SIZE_IMAGE}MB, please try again...!` }, res);
                    }
                }else if(allowedContentTypes.videoarray.includes(req.file.mimetype)){
                    let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                    if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO) {
                        awsCloud.saveToS3(req.file.buffer, req.token.userId.toString(), req.file.mimetype, 'scalpie').then((result) => {
                            (async () => {
                                let obj = {
                                    userid : new mongoose.Types.ObjectId(req.token.userId),
                                    photo : '',
                                    video : result.data.Key,
                                    timestamp : Date.now()
                                };
                                let createdData = await primary.model(constants.MODELS.hairprogresses, hairprogressModel).create(obj);
                                return responseManager.onSuccess('Hair progress data saved successfully...', createdData, res);
                            })().catch((error) => { return responseManager.onError(error, res); });
                        }).catch((error) => {
                            return responseManager.onError(error, res);
                        });
                    } else {
                        return responseManager.badrequest({ message: `file must be less then or equal ${process.env.MAX_UPLOAD_SIZE_VIDEO}MB, please try again...!` }, res);
                    }
                }
            }else{
                return responseManager.badrequest({ message: `Please upload a file to save scalpie data, please try again...!` }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.removehairprogressdetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            const { hairprogressid } = req.body;
            if(hairprogressid && hairprogressid != '' && hairprogressid != null && hairprogressid != undefined && mongoose.Types.ObjectId.isValid(hairprogressid)){
                await primary.model(constants.MODELS.hairprogresses, hairprogressModel).findByIdAndDelete(hairprogressid);
                return responseManager.onSuccess('Hair progress data removed successfully...', 1, res);
            }else{
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};