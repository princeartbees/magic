const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const onboardingModel = require('../../../models/onboardings.model');
const mongoose = require('mongoose');
const async = require('async');
exports.savelifestagedetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { onboardid, life_stage } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let life_stage_array = ['none', 'planning to get pregnant', 'pregnancy', 'post pregnancy (baby is less than 2 years old)', 'menopause'];
            if (life_stage && life_stage != null && life_stage != undefined && life_stage.trim() != '' && life_stage_array.includes(life_stage)) {
                if (onboardid && onboardid.trim() != '' && onboardid != null && mongoose.Types.ObjectId.isValid(onboardid)) {
                    let obj = {
                        life_stage: life_stage,
                    };
                    await primary.model(constants.MODELS.onboardings, onboardingModel).findByIdAndUpdate(onboardid, obj);
                    let updatedData = await primary.model(constants.MODELS.onboardings, onboardingModel).findById(onboardid).lean();
                    return responseManager.onSuccess('Onboard data updated successfully...', updatedData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid onboard ID, Please try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid life stage, Please select valid life stage and try again...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}