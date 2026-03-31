const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const askquestionModel = require('../../../models/askquestion.model');
exports.getanswer = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        const { question } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (question && question.trim() != '' && question != null) {
                let commonQuestions = [
                    "hy",
                    "hey",
                    "hi",
                    "hii",
                    "hiii",
                    "hiiiii",
                    "hello",
                    "hello,",
                    "hello how are you ?",
                    "how are you",
                    "how are you ?",
                    "good",
                    "good morning",
                    "good afternoon",
                    "good evening",
                    "good night",
                ];
                let defaultres = [{"answer" : 'I`m not sure about that, but if you tell me more, I can certainly try again'}];
                let welcomeres = [{"answer" : 'Welcome to Magics Hair Care, India`s most trusted brand for Hair Solutions!'}];
                if (question.trim().length >= 2) {
                    if(commonQuestions.includes(question)){
                        return responseManager.onSuccess('answer...', welcomeres, res);
                    }
                    let exitsanswer = await primary.model(constants.MODELS.askquestions, askquestionModel).find({ question: { '$regex': new RegExp(question, "i") } }).select('answer').lean();
                    if (exitsanswer && exitsanswer.length > 0) {
                        if (exitsanswer.length == 1) {
                            return responseManager.onSuccess('answer...', exitsanswer, res);
                        } else {
                            let exitquestion = await primary.model(constants.MODELS.askquestions, askquestionModel).find({ question: { '$regex': new RegExp(question, "i") } }).select('question').lean();
                            return responseManager.onSuccess('answer...', exitquestion, res);
                        }
                    } else {
                        return responseManager.onSuccess('answer...', defaultres, res);
                    }
                } else {
                    return responseManager.onSuccess('answer...', defaultres, res);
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