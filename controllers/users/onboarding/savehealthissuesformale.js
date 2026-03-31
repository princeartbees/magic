const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const onboardingModel = require('../../../models/onboardings.model');
const mongoose = require('mongoose');
const async = require('async');
exports.savehealthissuesformaledetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { onboardid, health_issues_male } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let health_issues_male_array = ['none', 'low blood pressure', 'high blood pressure', 'throid', 'cholesterol'];
            if (health_issues_male && health_issues_male != null && health_issues_male != undefined && health_issues_male.trim() != '' && health_issues_male_array.includes(health_issues_male)) {
                if (onboardid && onboardid.trim() != '' && onboardid != null && mongoose.Types.ObjectId.isValid(onboardid)) {
                    let obj = {
                        health_issues_male: health_issues_male,
                    };
                    await primary.model(constants.MODELS.onboardings, onboardingModel).findByIdAndUpdate(onboardid, obj);
                    let updatedData = await primary.model(constants.MODELS.onboardings, onboardingModel).findById(onboardid).lean();
                    return responseManager.onSuccess('Onboard data updated successfully...', updatedData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid onboard ID, Please try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid health issues, Please select valid health issues and try again...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}