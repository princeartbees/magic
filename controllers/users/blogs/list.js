const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const blogModel = require('../../../models/blogs.model');
const blogcategoriesModel = require('../../../models/blogcategories.model');
const likestoriesModel = require('../../../models/likestories.model');
const userModel = require('../../../models/users.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            primary.model(constants.MODELS.blogs, blogModel).paginate({
                status: true
            }, {
                page,
                limit: parseInt(limit),
                select: 'en_title media mediatype category en_brief en_content status en_author createdAt updatedAt search_tag seo_title seo_description',
                sort: { _id: -1 },
                populate: { path: 'category', model: primary.model(constants.MODELS.blogcategories, blogcategoriesModel), select: 'name' },
                lean: true
            }).then((blogsData) => {
                async.forEachSeries(blogsData.docs, (story, next_story) => {
                    (async () => {
                        let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(story._id) }));
                        let likestatus = await primary.model(constants.MODELS.likestories, likestoriesModel).findOne({ storyid: new mongoose.Types.ObjectId(story._id), userid: new mongoose.Types.ObjectId(userData._id) }).lean();
                        story.totallike = totalLike;
                        story.isLike = (likestatus == null) ? false : true;
                        next_story();
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Stories list...', blogsData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        primary.model(constants.MODELS.blogs, blogModel).paginate({
            status: true
        }, {
            page,
            limit: parseInt(limit),
            select: 'en_title media mediatype category en_brief en_content status en_author createdAt updatedAt search_tag seo_title seo_description',
            sort: { _id: -1 },
            populate: { path: 'category', model: primary.model(constants.MODELS.blogcategories, blogcategoriesModel), select: 'name' },
            lean: true
        }).then((blogsData) => {
            async.forEachSeries(blogsData.docs, (story, next_story) => {
                (async () => {
                    let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(story._id) }));
                    story.totallike = totalLike;
                    story.isLike = false;
                    next_story();
                })().catch((error) => {
                    return responseManager.onError(error, res);
                });
            }, () => {
                return responseManager.onSuccess('Stories list...', blogsData, res);
            });
        }).catch((error) => {
            return responseManager.onError(error, res);
        });
    }
};
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null) {
            let storiesData = await primary.model(constants.MODELS.blogs, blogModel).find({ status: true }).populate({ path: 'category', model: primary.model(constants.MODELS.blogcategories, blogcategoriesModel), select: 'name' }).sort({ _id: -1 }).select('en_title media mediatype category en_brief en_content status en_author createdAt updatedAt search_tag seo_title seo_description').lean();
            async.forEachSeries(storiesData, (story, next_story) => {
                (async () => {
                    let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(story._id) }));
                    let likestatus = await primary.model(constants.MODELS.likestories, likestoriesModel).findOne({ storyid: new mongoose.Types.ObjectId(story._id), userid: new mongoose.Types.ObjectId(userData._id) }).lean();
                    story.totallike = totalLike;
                    story.isLike = (likestatus == null) ? false : true;
                    next_story();
                })().catch((error) => {
                    return responseManager.onError(error, res);
                });
            }, () => {
                return responseManager.onSuccess('Stories list...', storiesData, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        let storiesData = await primary.model(constants.MODELS.blogs, blogModel).find({ status: true }).populate({ path: 'category', model: primary.model(constants.MODELS.blogcategories, blogcategoriesModel), select: 'name' }).sort({ _id: -1 }).select('en_title media mediatype category en_brief en_content status en_author createdAt updatedAt search_tag seo_title seo_description').lean();
        async.forEachSeries(storiesData, (story, next_story) => {
            (async () => {
                let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(story._id) }));
                story.totallike = totalLike;
                story.isLike = false;
                next_story();
            })().catch((error) => {
                return responseManager.onError(error, res);
            });
        }, () => {
            return responseManager.onSuccess('Stories list...', storiesData, res);
        });
    }
}
