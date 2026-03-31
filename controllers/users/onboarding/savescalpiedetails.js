const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const onboardingModel = require('../../../models/onboardings.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
const mongoose = require('mongoose');
const async = require('async');
exports.savescalpiedetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { onboardid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (onboardid && onboardid.trim() != '' && onboardid != null && mongoose.Types.ObjectId.isValid(onboardid)) {
                if (req.file) {
                    if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                        let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                        if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                            awsCloud.saveToS3(req.file.buffer, req.token.userId.toString(), req.file.mimetype, 'scalpie').then((result) => {
                                (async () => {
                                    let obj = {
                                        scalpie: result.data.Key
                                    };
                                    await primary.model(constants.MODELS.onboardings, onboardingModel).findByIdAndUpdate(onboardid, obj);
                                    let updatedData = await primary.model(constants.MODELS.onboardings, onboardingModel).findById(onboardid).lean();
                                    return responseManager.onSuccess('Onboard data updated successfully...', updatedData, res);
                                })().catch((error) => { return responseManager.onError(error, res); });
                            }).catch((error) => {
                                return responseManager.onError(error, res);
                            });
                        } else {
                            return responseManager.badrequest({ message: `file must be less then or equal ${process.env.MAX_UPLOAD_SIZE_IMAGE}MB, please try again...!` }, res);
                        }
                    }else{
                        return responseManager.badrequest({ message: `Invalid file format, Please upload a valid image file to save scalpie data and try again...!` }, res);
                    }
                }else{
                    return responseManager.badrequest({ message: `Please upload a file to save scalpie data, please try again...!` }, res);
                }
            }else{
                return responseManager.badrequest({ message: `Invalid onboarding ID to upload a file for scalpie..., please try again...!` }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};