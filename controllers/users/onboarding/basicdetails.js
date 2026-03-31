const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const onboardingModel = require('../../../models/onboardings.model');
const mongoose = require('mongoose');
const async = require('async');
exports.savebasiconboardingdetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { onboardid, fullname, age, gender } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (fullname && fullname != null && fullname != undefined && fullname.trim() != '') {
                if (age && age != null && age != undefined && !(isNaN(age)) && Number.isInteger(age)) {
                    if(gender && gender.trim() != '' && gender != null && gender != undefined){
                        if (onboardid && onboardid.trim() != '' && onboardid != null && mongoose.Types.ObjectId.isValid(onboardid)) {
                            let obj = {
                                fullname: fullname,
                                age: parseInt(age),
                                gender : gender
                            };
                            await primary.model(constants.MODELS.onboardings, onboardingModel).findByIdAndUpdate(onboardid, obj);
                            await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(req.token.userId, {gender : gender});
                            let updatedData = await primary.model(constants.MODELS.onboardings, onboardingModel).findById(onboardid).lean();
                            return responseManager.onSuccess('Onboard data updated successfully...', updatedData, res);
                        } else {
                            let obj = {
                                userid: new mongoose.Types.ObjectId(req.token.userId),
                                fullname: fullname,
                                age: parseInt(age),
                                gender : gender
                            };
                            let createdData = await primary.model(constants.MODELS.onboardings, onboardingModel).create(obj);
                            await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(req.token.userId, {gender : gender});
                            return responseManager.onSuccess('Onboard data created successfully...', createdData, res);
                        }
                    }else{
                        return responseManager.badrequest({message : 'Invalid gender...!'}, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid age, Age must be valid integer number...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid fullname, Full name can not be empty...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}