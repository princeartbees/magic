const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const askquestionModel = require('../../../models/askquestion.model');
exports.removequestion = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { questionid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (questionid && questionid.trim() != '' && questionid != null && mongoose.Types.ObjectId.isValid(questionid)) {
                await primary.model(constants.MODELS.askquestions, askquestionModel).findByIdAndDelete(questionid);
                return responseManager.onSuccess('Question remove successfully...', 1, res);
            } else {
                return responseManager.badrequest({ message: 'Invalid questionid...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}