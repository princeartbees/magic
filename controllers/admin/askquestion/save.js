const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const askquestionModel = require('../../../models/askquestion.model');
exports.savequestion = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { questionid, question, answer } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (question && question.trim() != '' && question != null) {
                if (answer && answer.trim() != '' && answer != null){
                    if (questionid && questionid.trim() != '' && questionid != null && mongoose.Types.ObjectId.isValid(questionid)) {
                        let checkExist = await primary.model(constants.MODELS.askquestions, askquestionModel).findOne({_id : {$ne : new mongoose.Types.ObjectId(questionid)}, question: question}).lean();
                        if(checkExist == null){
                            let obj = {
                                question: question,
                                answer: answer,
                                timestamp: Date.now(),
                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                            };
                            await primary.model(constants.MODELS.askquestions, askquestionModel).findByIdAndUpdate(questionid,obj);
                            let update = await primary.model(constants.MODELS.askquestions, askquestionModel).findById(questionid).lean();
                            return responseManager.onSuccess('Question updated successfully...', update, res);
                        }else{
                            return responseManager.badrequest({ message: 'This question already exist...!' }, res);
                        }
                    } else {
                        let checkExist = await primary.model(constants.MODELS.askquestions, askquestionModel).findOne({ question: question }).lean();
                        if (checkExist == null) {
                            let obj = {
                                question: question,
                                answer: answer,
                                timestamp: Date.now(),
                                createdBy: new mongoose.Types.ObjectId(adminData._id)
                            };
                            let questiondata = await primary.model(constants.MODELS.askquestions, askquestionModel).create(obj);
                            return responseManager.onSuccess('Question added successfully...', questiondata, res);
                        } else {
                            return responseManager.badrequest({ message: 'This question already exist...!' }, res);
                        }
                    }
                }else{
                    return responseManager.badrequest({ message: 'Invalid answer...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid question...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}