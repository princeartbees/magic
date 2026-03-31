const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const onboardingModel = require('../../../models/onboardings.model');
const mongoose = require('mongoose');
const async = require('async');
exports.savesleepdetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { onboardid, sleep } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let sleep_array = ['peacefully for 6-8 hours', 'disturbed sleep, i wake up atleast once a night', 'have difficulty falling a sleep'];
            if (sleep && sleep != null && sleep != undefined && sleep.trim() != '' && sleep_array.includes(sleep)) {
                if (onboardid && onboardid.trim() != '' && onboardid != null && mongoose.Types.ObjectId.isValid(onboardid)) {
                    let obj = {
                        sleep: sleep,
                    };
                    await primary.model(constants.MODELS.onboardings, onboardingModel).findByIdAndUpdate(onboardid, obj);
                    let updatedData = await primary.model(constants.MODELS.onboardings, onboardingModel).findById(onboardid).lean();
                    return responseManager.onSuccess('Onboard data updated successfully...', updatedData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid onboard ID, Please try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid sleeping issue, Please select valid sleeping issue and try again...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}