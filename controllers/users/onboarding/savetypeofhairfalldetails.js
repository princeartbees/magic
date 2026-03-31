const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const onboardingModel = require('../../../models/onboardings.model');
const mongoose = require('mongoose');
const async = require('async');
exports.savetypeofhairfalldetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { onboardid, type_of_hair_fall } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let type_of_hair_fall_array = ['yes, extreme hair fall', 'mild hair fall', 'no hair fall'];
            if (type_of_hair_fall && type_of_hair_fall != null && type_of_hair_fall != undefined && type_of_hair_fall.trim() != '' && type_of_hair_fall_array.includes(type_of_hair_fall)) {
                if (onboardid && onboardid.trim() != '' && onboardid != null && mongoose.Types.ObjectId.isValid(onboardid)) {
                    let obj = {
                        type_of_hair_fall: type_of_hair_fall,
                    };
                    await primary.model(constants.MODELS.onboardings, onboardingModel).findByIdAndUpdate(onboardid, obj);
                    let updatedData = await primary.model(constants.MODELS.onboardings, onboardingModel).findById(onboardid).lean();
                    return responseManager.onSuccess('Onboard data updated successfully...', updatedData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid onboard ID, Please try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid hair fall type, Please select valid hair fall type and try again...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};