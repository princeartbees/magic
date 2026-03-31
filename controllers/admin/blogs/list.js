const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const blogModel = require('../../../models/blogs.model');
const blogcategoryModel = require('../../../models/blogcategories.model');
const likestoriesModel = require('../../../models/likestories.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            primary.model(constants.MODELS.blogs, blogModel).paginate({
                $or : [
                    {en_title: { '$regex': new RegExp(search, "i") }},
                    {en_author: { '$regex': new RegExp(search, "i") }}
                ]
            }, {
                page,
                limit: parseInt(limit),
                populate : {path : 'category', model : primary.model(constants.MODELS.blogcategories,blogcategoryModel), select : 'name'},
                lean: true
            }).then((blogData) => {
                async.forEachSeries(blogData.docs, (story, next_story) => {
                    (async () => {
                        let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(story._id) }));
                        story.totallike = totalLike;
                        next_story();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Blogs list...', blogData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let blogData = await primary.model(constants.MODELS.blogs, blogModel).find({
                $or : [
                    {en_title: { '$regex': new RegExp(search, "i") }},
                    {en_author: { '$regex': new RegExp(search, "i") }}
                ]
            }).populate({path : 'category', model : primary.model(constants.MODELS.blogcategories,blogcategoryModel), select : 'name'}).lean();
            async.forEachSeries(blogData, (story, next_story) => {
                (async () => {
                    let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(story._id) }));
                    story.totallike = totalLike;
                    next_story();
                })().catch((error) => {
                    return responseManager.onError(error, res);
                });
            }, () => {
                return responseManager.onSuccess('Blogs list...', blogData, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
