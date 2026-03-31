const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const blogModel = require('../../../models/blogs.model');
exports.changeblogStatus = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { blogid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (blogid && blogid.trim() != '' && blogid != null && mongoose.Types.ObjectId.isValid(blogid)) {
                let blogData = await primary.model(constants.MODELS.blogs, blogModel).findById(blogid).lean();
                if (blogData && blogData != null) {
                    let obj = {
                        status: (blogData.status === true) ? false : true
                    };
                    await primary.model(constants.MODELS.blogs, blogModel).findByIdAndUpdate(blogid, obj);
                    let updatedblogdata = await primary.model(constants.MODELS.blogs, blogModel).findById(blogid).lean();
                    return responseManager.onSuccess('Blog data updated successfully...', updatedblogdata, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid blog id...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid blog id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}