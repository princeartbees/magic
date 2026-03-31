const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const gallaryModel = require('../../../models/gallaries.model');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    primary.model(constants.MODELS.gallaries, gallaryModel).paginate({
        status: true
    }, {
        page,
        limit: parseInt(limit),
        sort : {_id : -1},
        lean: true
    }).then((gallaryData) => {
        return responseManager.onSuccess('Gallaries list...', gallaryData, res);
    }).catch((error) => {
        return responseManager.onError(error, res);
    });
};
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let gallaryData = await primary.model(constants.MODELS.gallaries, gallaryModel).find({ status: true }).sort({_id : -1}).lean();
    return responseManager.onSuccess('Gallaries list...', gallaryData, res);
}
