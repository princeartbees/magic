const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const onboardingModel = require('../../../models/onboardings.model');
exports.getoneProfile = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).select('profile_pic fullname email gender country_code country_wise_contact mobile base_currency status').lean();
        if (userData && userData != null && userData.status === true) {
            let onboardingData = await primary.model(constants.MODELS.onboardings, onboardingModel).findOne({userid : new mongoose.Types.ObjectId(userData._id)}).lean();
            if(onboardingData && onboardingData != null){
                userData.onboardingData = onboardingData;
            }else{
                userData.onboardingData = {};
            }
            return responseManager.onSuccess('User profile details...', userData, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}