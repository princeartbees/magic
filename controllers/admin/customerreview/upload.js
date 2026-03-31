const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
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
                    if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                        if (sizeOfImageInMB <= 5) {
                            awsCloud.saveToS3(req.file.buffer, adminData._id.toString(), req.file.mimetype, 'customerreview').then((result) => {
                                let Data = {
                                    imagePath: result.data.Key
                                };
                                return responseManager.onSuccess('Image upload successfully...', Data, res);
                            }).catch((error) => {
                                return responseManager.onError(error, res);
                            });
                        } else {
                            awsCloud.saveToS3Multipart(req.file.buffer, adminData._id.toString(), req.file.mimetype, 'customerreview').then((result) => {
                                let Data = {
                                    imagePath: result.data.Key
                                };
                                return responseManager.onSuccess('Image uploaded successfully...', Data, res);
                            }).catch((error) => {
                                return responseManager.onError(error, res);
                            });
                        }
                    }else{
                        return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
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