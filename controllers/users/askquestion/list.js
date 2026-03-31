const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const askquestionModel = require('../../../models/askquestion.model');
exports.withoutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.userId)){
        const {search} = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if(userData && userData != null && userData.status === true){
            let askquestionData = await primary.model(constants.MODELS.askquestions, askquestionModel).find({question: { '$regex': new RegExp(search, "i") }}).select('question').lean();
            return responseManager.onSuccess('Question list...', askquestionData, res);
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}