const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const hairprogressModel = require('../../../models/hairprogresses.model');
const mongoose = require('mongoose');
const async = require('async');
exports.withpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let { page, limit } = req.body;
            primary.model(constants.MODELS.hairprogresses, hairprogressModel).paginate({
                userid : new mongoose.Types.ObjectId(req.token.userId)
            }, {
                page,
                limit: parseInt(limit),
                sort : { timestamp : -1 },
                lean: true
            }).then((hairprogresslist) => {
                return responseManager.onSuccess('Hair Progress list...', hairprogresslist, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.withoutpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let hairprogresslist = await primary.model(constants.MODELS.hairprogresses, hairprogressModel).find({userid : new mongoose.Types.ObjectId(req.token.userId)}).sort({ timestamp : -1 }).lean();
            return responseManager.onSuccess('Hair Progress list...', hairprogresslist, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};