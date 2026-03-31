const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const userModel = require('../../../models/users.model');
const planModel = require('../../../models/plan.model');
const addressModel = require('../../../models/address.model');
const subscriptionModel = require('../../../models/subscriptionplan.model');
const async = require('async');
exports.withOutpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let userplanData = await primary.model(constants.MODELS.plans, planModel).find({ orderid: { '$regex': new RegExp(search, "i") } }).populate([
                { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionModel), select: '-createdAt -updatedAt -__v' },
                { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -select -createBy -createdAt -updatedAt -__v' },
                { path: 'createdBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
            ]).sort({_id : -1}).lean();
            async.forEachSeries(userplanData, (plan, next_plan) => {
                let totaldeliverycount = plan.delivery.filter(d => d.fullfill_status === 'delivered').length;
                plan.deliveredcount = totaldeliverycount;
                if(totaldeliverycount == plan.planid.delivery_number){
                    plan.deliveredstatus = 'Completed'
                }else{
                    plan.deliveredstatus = 'Pending'
                }
                next_plan();
            },() => {
                return responseManager.onSuccess('User plan list...', userplanData, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { page, limit, search } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            primary.model(constants.MODELS.plans, planModel).paginate({
                orderid: { '$regex': new RegExp(search, "i") },
            }, {
                page,
                limit: parseInt(limit),
                populate: [
                    { path: 'planid', model: primary.model(constants.MODELS.subscriptionplans, subscriptionModel), select: '-createdAt -updatedAt -__v' },
                    { path: 'addressid', model: primary.model(constants.MODELS.address, addressModel), select: '-status -select -createBy -createdAt -updatedAt -__v' },
                    { path: 'createdBy', model: primary.model(constants.MODELS.users, userModel), select: 'profile_pic fullname email country_code mobile' }
                ],
                sort : {_id : -1},
                lean: true
            }).then((userplanData) => {
                async.forEachSeries(userplanData.docs, (plan, next_plan) => {
                    let totaldeliverycount = plan.delivery.filter(d => d.fullfill_status === 'delivered').length;
                    plan.deliveredcount = totaldeliverycount;
                    if(totaldeliverycount == plan.planid.delivery_number){
                        plan.deliveredstatus = 'Completed'
                    }else{
                        plan.deliveredstatus = 'Pending'
                    }
                    next_plan();
                },() => {
                    return responseManager.onSuccess('User plan list...', userplanData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
