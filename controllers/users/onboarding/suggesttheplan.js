const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const onboardingModel = require('../../../models/onboardings.model');
const subscriptionplanModel = require('../../../models/subscriptionplan.model');
const mongoose = require('mongoose');
const async = require('async');
exports.suggestplandetails = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { onboardid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (onboardid && onboardid.trim() != '' && onboardid != null && mongoose.Types.ObjectId.isValid(onboardid)) {
                let onboarddata = await primary.model(constants.MODELS.onboardings, onboardingModel).findById(onboardid).lean();
                if (onboarddata) {
                    if (onboarddata.which_stage) {
                        if (userData.base_currency === 'INR') {
                            if (onboarddata.which_stage == 'stage01' || onboarddata.which_stage == 'stage02') {
                                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage1&2', status: true }).select('-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount').lean();
                                return responseManager.onSuccess('Plan details...', planData, res);
                            } else if (onboarddata.which_stage == 'stage03' || onboarddata.which_stage == 'stage04') {
                                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage3&4', status: true }).select('-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount').lean();
                                return responseManager.onSuccess('Plan details...', planData, res);
                            } else if (onboarddata.which_stage == 'stage05' || onboarddata.which_stage == 'stage06') {
                                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage5&6', status: true }).select('-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount').lean();
                                return responseManager.onSuccess('Plan details...', planData, res);
                            }else{
                                return responseManager.badrequest({message : 'Invalid stage...!'}, res);
                            }
                        } else {
                            if (onboarddata.which_stage == 'stage01' || onboarddata.which_stage == 'stage02') {
                                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage1&2', status: true }).select('-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount').lean();
                                return responseManager.onSuccess('Plan details...', planData, res);
                            } else if (onboarddata.which_stage == 'stage03' || onboarddata.which_stage == 'stage04') {
                                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage3&4', status: true }).select('-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount').lean();
                                return responseManager.onSuccess('Plan details...', planData, res);
                            } else if (onboarddata.which_stage == 'stage05' || onboarddata.which_stage == 'stage06') {
                                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage5&6', status: true }).select('-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount').lean();
                                return responseManager.onSuccess('Plan details...', planData, res);
                            }else{
                                return responseManager.badrequest({message : 'Invalid stage...!'}, res);
                            }
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid stage, Please try again...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid onboard ID, Please try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid onboard ID, Please try again...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.suggestplandetailsbeforelogin = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { stage } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (stage) {
        if (req.country && req.country == 'IN') {
            if (stage == 'stage01' || stage == 'stage02') {
                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage1&2', status: true }).select('-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount').lean();
                return responseManager.onSuccess('Plan details...', planData, res);
            } else if (stage == 'stage03' || stage == 'stage04') {
                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage3&4', status: true }).select('-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount').lean();
                return responseManager.onSuccess('Plan details...', planData, res);
            } else if (stage == 'stage05' || stage == 'stage06') {
                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage5&6', status: true }).select('-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount').lean();
                return responseManager.onSuccess('Plan details...', planData, res);
            }else{
                return responseManager.badrequest({message : 'Invalid stage...!'}, res);
            }
        } else {
            if (stage == 'stage01' || stage == 'stage02') {
                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage1&2', status: true }).select('-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount').lean();
                return responseManager.onSuccess('Plan details...', planData, res);
            } else if (stage == 'stage03' || stage == 'stage04') {
                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage3&4', status: true }).select('-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount').lean();
                return responseManager.onSuccess('Plan details...', planData, res);
            } else if (stage == 'stage05' || stage == 'stage06') {
                let planData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: 'stage5&6', status: true }).select('-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount').lean();
                return responseManager.onSuccess('Plan details...', planData, res);
            }else{
                return responseManager.badrequest({message : 'Invalid stage...!'}, res);
            }
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid stage, Please try again...!' }, res);
    }
}; 