const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const planModel = require('../../../models/plan.model');
const subscriptionplanModel = require('../../../models/subscriptionplan.model');
const addressModel = require('../../../models/address.model');
const async = require('async');
exports.withpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            const { page, limit, language } = req.body;
            let inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -quantity -gu_planname -gu_description -hi_planname -hi_description -mr_planname -mr_description';
            let usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -quantity -gu_planname -gu_description -hi_planname -hi_description -mr_planname -mr_description';
            if (language && language.trim() != '' && language === 'gujarati') {
                inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -quantity -en_planname -en_description -hi_planname -hi_description -mr_planname -mr_description';
                usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -quantity -en_planname -en_description -hi_planname -hi_description -mr_planname -mr_description';
            } else if (language && language.trim() != '' && language === 'hindi') {
                inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -quantity -en_planname -en_description -gu_planname -gu_description -mr_planname -mr_description';
                usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -quantity -en_planname -en_description -gu_planname -gu_description -mr_planname -mr_description';
            } else if (language && language.trim() != '' && language === 'marathi') {
                inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -quantity -en_planname -en_description -gu_planname -gu_description -hi_planname -hi_description';
                usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -quantity -en_planname -en_description -gu_planname -gu_description -hi_planname -hi_description';
            }
            let currentTimestamp = parseInt(Date.now() + 19800000);
            if (userData.base_currency === 'INR') {
                primary.model(constants.MODELS.plans, planModel).paginate({
                    createdBy: new mongoose.Types.ObjectId(userData._id)
                }, {
                    page,
                    limit: parseInt(limit),
                    populate: [
                        { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel), select: inrselectkey },
                        { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -select -createBy -createdAt -updatedAt -__v' }
                    ],
                    sort: { _id: -1 },
                    lean: true
                }).then((planData) => {
                    async.forEachSeries(planData.docs, (plan, next_plan) => {
                        let planlasttimestamp = plan.delivery[plan.delivery.length - 1].deliverytimestamp;
                        if (currentTimestamp <= planlasttimestamp) {
                            plan.planstatus = 'Active';
                        } else {
                            plan.planstatus = 'Expired';
                        }
                        if (plan.status === 'cancel') {
                            plan.planstatus = 'Cancelled';
                        }
                        next_plan();
                    }, () => {
                        return responseManager.onSuccess('Plan list...', planData, res);
                    });
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            } else {
                primary.model(constants.MODELS.plans, planModel).paginate({
                    createdBy: new mongoose.Types.ObjectId(userData._id)
                }, {
                    page,
                    limit: parseInt(limit),
                    populate: [
                        { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel), select: usdselectkey },
                        { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -select -createBy -createdAt -updatedAt -__v' }
                    ],
                    sort: { _id: -1 },
                    lean: true
                }).then((planData) => {
                    async.forEachSeries(planData.docs, (plan, next_plan) => {
                        let planlasttimestamp = plan.delivery[plan.delivery.length - 1].deliverytimestamp;
                        if (currentTimestamp <= planlasttimestamp) {
                            plan.planstatus = 'Active';
                        } else {
                            plan.planstatus = 'Expired';
                        }
                        if (plan.status === 'cancel') {
                            plan.planstatus = 'Cancelled';
                        }
                        next_plan();
                    }, () => {
                        return responseManager.onSuccess('Plan list...', planData, res);
                    });
                }).catch((error) => {
                    return responseManager.onError(error, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.withoutpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        const { language } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -quantity -gu_planname -gu_description -hi_planname -hi_description -mr_planname -mr_description';
            let usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -quantity -gu_planname -gu_description -hi_planname -hi_description -mr_planname -mr_description';
            if (language && language.trim() != '' && language === 'gujarati') {
                inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -quantity -en_planname -en_description -hi_planname -hi_description -mr_planname -mr_description';
                usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -quantity -en_planname -en_description -hi_planname -hi_description -mr_planname -mr_description';
            } else if (language && language.trim() != '' && language === 'hindi') {
                inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -quantity -en_planname -en_description -gu_planname -gu_description -mr_planname -mr_description';
                usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -quantity -en_planname -en_description -gu_planname -gu_description -mr_planname -mr_description';
            } else if (language && language.trim() != '' && language === 'marathi') {
                inrselectkey = '-usd_price -discount_usd_per -discount_usd_amount -discounted_usd_amount -quantity -en_planname -en_description -gu_planname -gu_description -hi_planname -hi_description';
                usdselectkey = '-inr_price -discount_inr_per -discount_inr_amount -discounted_inr_amount -quantity -en_planname -en_description -gu_planname -gu_description -hi_planname -hi_description';
            }
            let currentTimestamp = parseInt(Date.now() + 19800000);
            if (userData.base_currency === 'INR') {
                let planData = await primary.model(constants.MODELS.plans, planModel).find({ createdBy: new mongoose.Types.ObjectId(userData._id) }).populate([
                    { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel), select: inrselectkey },
                    { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -select -createBy -createdAt -updatedAt -__v' }
                ]).sort({ _id: -1 }).lean();
                async.forEachSeries(planData, (plan, next_plan) => {
                    let planlasttimestamp = plan.delivery[plan.delivery.length - 1].deliverytimestamp;
                    if (currentTimestamp <= planlasttimestamp) {
                        plan.planstatus = 'Active';
                    } else {
                        plan.planstatus = 'Expired';
                    }
                    if (plan.status === 'cancel') {
                        plan.planstatus = 'Cancelled';
                    }
                    next_plan();
                }, () => {
                    return responseManager.onSuccess('Plan list...', planData, res);
                });
            } else {
                let planData = await primary.model(constants.MODELS.plans, planModel).find({ createdBy: new mongoose.Types.ObjectId(userData._id) }).populate([
                    { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel), select: usdselectkey },
                    { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -select -createBy -createdAt -updatedAt -__v' }
                ]).sort({ _id: -1 }).lean();
                async.forEachSeries(planData, (plan, next_plan) => {
                    let planlasttimestamp = plan.delivery[plan.delivery.length - 1].deliverytimestamp;
                    if (currentTimestamp <= planlasttimestamp) {
                        plan.planstatus = 'Active';
                    } else {
                        plan.planstatus = 'Expired';
                    }
                    if (plan.status === 'cancel') {
                        plan.planstatus = 'Cancelled';
                    }
                    next_plan();
                }, () => {
                    return responseManager.onSuccess('Plan list...', planData, res);
                });
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}