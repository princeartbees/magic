const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const sizeModel = require('../../../models/sizes.model');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            primary.model(constants.MODELS.size, sizeModel).paginate({
                size_name: { '$regex': new RegExp(search, "i") },
            }, {
                page,
                limit: parseInt(limit),
                lean: true
            }).then((sizeData) => {
                return responseManager.onSuccess('Size list...', sizeData, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            })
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
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let sizeData = await primary.model(constants.MODELS.size, sizeModel).find({status : true}).lean();
            return responseManager.onSuccess('Size list...', sizeData, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}