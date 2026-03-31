const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const awsCloud = require('../../../utilities/aws');
exports.bannreUpload = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (req.file) {
                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                if (sizeOfImageInMB <= 5) {
                    awsCloud.saveToS3(req.file.buffer, 'coupon', req.file.mimetype, 'Image').then((result) => {
                        let obj = {
                            path: result.data.Key
                        };
                        return responseManager.onSuccess('Coupon banner upload successfully...', obj, res);
                    }).catch((error) => {
                        return responseManager.onError(error, res);
                    });
                } else {
                    awsCloud.saveToS3Multipart(req.file.buffer, 'coupon', req.file.mimetype, 'Image').then((result) => {
                        let obj = {
                            path: result.data.Key
                        };
                        return responseManager.onSuccess('Coupon banner upload successfully...', obj, res);
                    }).catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }
            } else {
                return responseManager.badrequest({ message: 'Please select banner image...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}