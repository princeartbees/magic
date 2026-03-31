const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const subscriptionplanModel = require('../../../models/subscriptionplan.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const sizeModel = require('../../../models/sizes.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).paginate({
                $or: [
                    { en_planname: { '$regex': new RegExp(search, "i") } },
                    { duration: { '$regex': new RegExp(search, "i") } }
                ]
            }, {
                page,
                limit: parseInt(limit),
                lean: true
            }).then((subscriptionplanData) => {
                return responseManager.onSuccess('Subscription plan list...', subscriptionplanData, res);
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
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let subscriptionplanData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).find({
                $or: [
                    { en_planname: { '$regex': new RegExp(search, "i") } },
                    { duration: { '$regex': new RegExp(search, "i") } }
                ]
            }).lean();
            return responseManager.onSuccess('Subscription plan list...', subscriptionplanData, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}