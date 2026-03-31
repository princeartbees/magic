const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const advertisingModel = require('../../../models/advertising.model');
const advertisingpagesModel = require('../../../models/advertisingpage.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { page, limit } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    primary.model(constants.MODELS.advertisings, advertisingModel).paginate({
        status: true
    }, {
        page,
        limit: parseInt(limit),
        populate: { path: 'advertisingpage.pageid', model: primary.model(constants.MODELS.advertisingpages, advertisingpagesModel), select: 'title' },
        lean: true
    }).then((advertisingsData) => {
        return responseManager.onSuccess('Advertisings list...', advertisingsData, res);
    }).catch((error) => {
        return responseManager.onError(error, res);
    });
}
exports.withoutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let advertisingsData = await primary.model(constants.MODELS.advertisings, advertisingModel).find({ status: true }).populate({ path: 'advertisingpage.pageid', model: primary.model(constants.MODELS.advertisingpages, advertisingpagesModel), select: 'title' }).lean();
    return responseManager.onSuccess('Advertisings list...', advertisingsData, res);
}