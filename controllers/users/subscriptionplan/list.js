const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const subscriptionplanModel = require('../../../models/subscriptionplan.model');
exports.withpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    const { page, limit, language } = req.body;
    let inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -gu_planname -gu_description -hi_planname -hi_description -mr_planname -mr_description';
    let usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -gu_planname -gu_description -hi_planname -hi_description -mr_planname -mr_description';
    if (language && language.trim() != '' && language === 'gujarati') {
        inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -en_planname -en_description -hi_planname -hi_description -mr_planname -mr_description';
        usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -en_planname -en_description -hi_planname -hi_description -mr_planname -mr_description';
    } else if (language && language.trim() != '' && language === 'hindi') {
        inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -en_planname -en_description -gu_planname -gu_description -mr_planname -mr_description';
        usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -en_planname -en_description -gu_planname -gu_description -mr_planname -mr_description';
    } else if (language && language.trim() != '' && language === 'marathi') {
        inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -en_planname -en_description -gu_planname -gu_description -hi_planname -hi_description';
        usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -en_planname -en_description -gu_planname -gu_description -hi_planname -hi_description';
    }
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (userData.base_currency === 'INR') {
                primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).paginate({
                    status: true
                }, {
                    page,
                    limit: parseInt(limit),
                    select: inrselectkey,
                    lean: true
                }).then((subscriptionData) => {
                    return responseManager.onSuccess('Subscription plan list...', subscriptionData, res);
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            } else {
                primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).paginate({
                    status: true
                }, {
                    page,
                    limit: parseInt(limit),
                    select: usdselectkey,
                    lean: true
                }).then((subscriptionData) => {
                    return responseManager.onSuccess('Subscription plan list...', subscriptionData, res);
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        if (req.country && req.country == 'IN') {
            primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).paginate({
                status: true
            }, {
                page,
                limit: parseInt(limit),
                select: inrselectkey,
                lean: true
            }).then((subscriptionData) => {
                return responseManager.onSuccess('Subscription plan list...', subscriptionData, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).paginate({
                status: true
            }, {
                page,
                limit: parseInt(limit),
                select: usdselectkey,
                lean: true
            }).then((subscriptionData) => {
                return responseManager.onSuccess('Subscription plan list...', subscriptionData, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        }
    }
}
exports.withoutpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    const { language } = req.body;
    let inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -gu_planname -gu_description -hi_planname -hi_description -mr_planname -mr_description';
    let usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -gu_planname -gu_description -hi_planname -hi_description -mr_planname -mr_description';
    if (language && language.trim() != '' && language === 'gujarati') {
        inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -en_planname -en_description -hi_planname -hi_description -mr_planname -mr_description';
        usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -en_planname -en_description -hi_planname -hi_description -mr_planname -mr_description';
    } else if (language && language.trim() != '' && language === 'hindi') {
        inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -en_planname -en_description -gu_planname -gu_description -mr_planname -mr_description';
        usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -en_planname -en_description -gu_planname -gu_description -mr_planname -mr_description';
    } else if (language && language.trim() != '' && language === 'marathi') {
        inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -en_planname -en_description -gu_planname -gu_description -hi_planname -hi_description';
        usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -en_planname -en_description -gu_planname -gu_description -hi_planname -hi_description';
    }
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (userData.base_currency === 'INR') {
                let subscriptionData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).find({ status: true }).select(inrselectkey).lean();
                return responseManager.onSuccess('Subscription plan list...', subscriptionData, res);
            } else {
                let subscriptionData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).find({ status: true }).select(usdselectkey).lean();
                return responseManager.onSuccess('Subscription plan list...', subscriptionData, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        if (req.country && req.country == 'IN') {
            let subscriptionData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).find({ status: true }).select(inrselectkey).lean();
            return responseManager.onSuccess('Subscription plan list...', subscriptionData, res);
        } else {
            let subscriptionData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).find({ status: true }).select(usdselectkey).lean();
            return responseManager.onSuccess('Subscription plan list...', subscriptionData, res);
        }
    }
}