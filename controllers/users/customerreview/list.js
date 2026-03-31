const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const customerreviewModel = require('../../../models/customerreview.model');
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let customerData = await primary.model(constants.MODELS.customerreviews, customerreviewModel).find({ status: true }).sort({_id : -1}).lean();
    return responseManager.onSuccess('Customer review list...', customerData, res);
}
