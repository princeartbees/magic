const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const blogModel = require('../../../models/blogs.model');
const blogcategoriesModel = require('../../../models/blogcategories.model');
const likestoriesModel = require('../../../models/likestories.model');
const userModel = require('../../../models/users.model');
exports.getoneBlog = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { storyid, slug } = req.body;
    if (storyid && storyid.trim() != '' && storyid != null && mongoose.Types.ObjectId.isValid(storyid)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
            let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
            if (userData && userData != null && userData.status === true) {
                let storiesData = await primary.model(constants.MODELS.blogs, blogModel).findById(storyid).populate({ path: 'category', model: primary.model(constants.MODELS.blogcategories, blogcategoriesModel), select: 'name' }).select('en_title media mediatype category en_brief en_content status en_author createdAt updatedAt search_tag seo_title seo_description').lean();
                let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(storyid) }));
                let likestatus = await primary.model(constants.MODELS.likestories, likestoriesModel).findOne({ storyid: new mongoose.Types.ObjectId(storyid), userid: new mongoose.Types.ObjectId(userData._id) }).lean();
                storiesData.totallike = totalLike;
                storiesData.isLike = (likestatus == null) ? false : true;
                return responseManager.onSuccess('Stories list...', storiesData, res);
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            let storiesData = await primary.model(constants.MODELS.blogs, blogModel).findById(storyid).populate({ path: 'category', model: primary.model(constants.MODELS.blogcategories, blogcategoriesModel), select: 'name' }).select('en_title media mediatype category en_brief en_content status en_author createdAt updatedAt search_tag seo_title seo_description').lean();
            let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(storyid) }));
            storiesData.totallike = totalLike;
            storiesData.isLike = false;
            return responseManager.onSuccess('Stories list...', storiesData, res);
        }
    } else if (slug && slug.trim() != '' && slug != null && slug != undefined) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
            let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
            if (userData && userData != null && userData.status === true) {
                let storiesData = await primary.model(constants.MODELS.blogs, blogModel).findOne({ search_tag: slug }).populate({ path: 'category', model: primary.model(constants.MODELS.blogcategories, blogcategoriesModel), select: 'name' }).select('en_title media mediatype category en_brief en_content status en_author createdAt updatedAt search_tag seo_title seo_description').lean();
                if (storiesData && storiesData != null) {
                    let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(storiesData._id) }));
                    let likestatus = await primary.model(constants.MODELS.likestories, likestoriesModel).findOne({ storyid: new mongoose.Types.ObjectId(storiesData._id), userid: new mongoose.Types.ObjectId(userData._id) }).lean();
                    storiesData.totallike = totalLike;
                    storiesData.isLike = (likestatus == null) ? false : true;
                    return responseManager.onSuccess('Stories list...', storiesData, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid stories details...!' }, res);
                }
            } else {
                return responseManager.unauthorisedRequest(res);
            }
        } else {
            let storiesData = await primary.model(constants.MODELS.blogs, blogModel).findOne({ search_tag: slug }).populate({ path: 'category', model: primary.model(constants.MODELS.blogcategories, blogcategoriesModel), select: 'name' }).select('en_title media mediatype category en_brief en_content status en_author createdAt updatedAt search_tag seo_title seo_description').lean();
            if (storiesData && storiesData != null) {
                let totalLike = parseInt(await primary.model(constants.MODELS.likestories, likestoriesModel).countDocuments({ storyid: new mongoose.Types.ObjectId(storiesData._id) }));
                storiesData.totallike = totalLike;
                storiesData.isLike = false;
                return responseManager.onSuccess('Stories list...', storiesData, res);
            } else {
                return responseManager.badrequest({ message: 'Invalid stories details...!' }, res);
            }
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid story or slug details...!' }, res);
    }
}
