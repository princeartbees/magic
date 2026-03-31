const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const allowContentType = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
exports.profileUpload = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (req.file) {
                if(req.file.mimetype){
                    if (allowContentType.imagearray.includes(req.file.mimetype)) {
                        let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                        if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                            let uploadResult = await awsCloud.saveToS3(req.file.buffer, userData._id.toString(), req.file.mimetype, 'profile');
                            if(uploadResult && uploadResult != null){
                                let obj = {
                                    profile_pic: uploadResult.data.Key
                                };
                                let update = await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
                                return responseManager.onSuccess('User profile updated successfully...', obj, res);
                            }else{
                                return responseManager.badrequest({ message: 'An error occurred while completing the file upload ..!' }, res);
                            }
                        }else{
                            return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Only image file allow..!' }, res);
                    }
                }else{
                    return responseManager.badrequest({ message: 'Please select valid file for profile..!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Please select Image...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}