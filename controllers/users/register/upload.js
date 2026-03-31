const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
exports.uploadprofile = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.file) {
        if (req.file.mimetype) {
            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                    awsCloud.saveToS3(req.file.buffer, 'user', req.file.mimetype, 'profile').then((result) => {
                        let Data = {
                            imagePath: result.data.Key
                        };
                        return responseManager.onSuccess('Profile Image uploaded successfully...', Data, res);
                    }).catch((error) => {
                        return responseManager.onError(error, res);
                    });
                } else {
                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Only image file allow for profile...!...!' }, res);
            }
        } else {
            return responseManager.badrequest({ message: 'Please select valid image for profile...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Please select image for profile...!' }, res);
    }
};