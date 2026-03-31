const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const blogModel = require('../../../models/blogs.model');
const userModel = require('../../../models/users.model');
const likestoriesModel = require('../../../models/likestories.model');
exports.likestories = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            const { storyid } = req.body;
            if (storyid && storyid.trim() != '' && storyid != null && mongoose.Types.ObjectId.isValid(storyid)) {
                let storyData = await primary.model(constants.MODELS.likestories, likestoriesModel).findOne({ storyid: new mongoose.Types.ObjectId(storyid), userid: new mongoose.Types.ObjectId(req.token.userId) }).lean();
                if (storyData == null) {
                    let obj = {
                        storyid: new mongoose.Types.ObjectId(storyid),
                        userid: new mongoose.Types.ObjectId(userData._id),
                        timestamp: Date.now()
                    };
                    let likeData = await primary.model(constants.MODELS.likestories, likestoriesModel).create(obj);
                    return responseManager.onSuccess('Story liked successfully...', likeData, res);
                } else {
                    await primary.model(constants.MODELS.likestories, likestoriesModel).findByIdAndDelete(storyData._id);
                    return responseManager.onSuccess('Story dislike successfully...', 1, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid story id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
