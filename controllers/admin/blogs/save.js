const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const blogModel = require('../../../models/blogs.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
exports.saveBlogData = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { blogid, en_title, categoryid, en_brief, en_content, en_author, search_tag, seo_title, seo_description } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (en_title && en_title.trim() != '' && en_title != null) {
                if (categoryid && categoryid.trim() != '' && mongoose.Types.ObjectId.isValid(categoryid)) {
                    if (en_brief && en_brief.trim() != '' && en_brief != null) {
                        if (en_content && en_content.trim() != '' && en_content != null) {
                            if (en_author && en_author.trim() != '' && en_author != null) {
                                if (seo_title && seo_title.trim() != '' && seo_title != null && seo_title != undefined) {
                                    if (seo_description && seo_description.trim() != '' && seo_description != null && seo_description != undefined) {
                                        if (blogid && blogid != null && mongoose.Types.ObjectId.isValid(blogid)) {
                                            let checkExist = await primary.model(constants.MODELS.blogs, blogModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(blogid) }, search_tag: search_tag }).lean();
                                            if (checkExist == null) {
                                                if (req.file) {
                                                    if (req.file.mimetype) {
                                                        if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                                            let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                                            if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                                                awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'blogs').then((result) => {
                                                                    (async () => {
                                                                        let obj = {
                                                                            en_title: en_title,
                                                                            media: result.data.Key,
                                                                            mediatype: 'image',
                                                                            category: new mongoose.Types.ObjectId(categoryid),
                                                                            en_brief: en_brief,
                                                                            en_content: en_content,
                                                                            en_author: en_author,
                                                                            seo_title: seo_title,
                                                                            seo_description: seo_description,
                                                                            search_tag: (search_tag && search_tag.trim() != '') ? search_tag : '',
                                                                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                                        };
                                                                        await primary.model(constants.MODELS.blogs, blogModel).findByIdAndUpdate(blogid, obj);
                                                                        let updatedblogdata = await primary.model(constants.MODELS.blogs, blogModel).findById(blogid).lean();
                                                                        return responseManager.onSuccess('Blog data updated successfully...', updatedblogdata, res);
                                                                    })().catch((error) => { return responseManager.onError(error, res); });
                                                                }).catch((error) => {
                                                                    return responseManager.onError(error, res);
                                                                });
                                                            } else {
                                                                return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                                                            }
                                                        } else if (allowedContentTypes.videoarray.includes(req.file.mimetype)) {
                                                            let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                                            if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO) {
                                                                awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'blogs').then((result) => {
                                                                    (async () => {
                                                                        let obj = {
                                                                            en_title: en_title,
                                                                            media: result.data.Key,
                                                                            mediatype: 'video',
                                                                            category: new mongoose.Types.ObjectId(categoryid),
                                                                            en_brief: en_brief,
                                                                            en_content: en_content,
                                                                            en_author: en_author,
                                                                            seo_title: seo_title,
                                                                            seo_description: seo_description,
                                                                            search_tag: (search_tag && search_tag.trim() != '') ? search_tag : '',
                                                                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                                        };
                                                                        await primary.model(constants.MODELS.blogs, blogModel).findByIdAndUpdate(blogid, obj);
                                                                        let updatedblogdata = await primary.model(constants.MODELS.blogs, blogModel).findById(blogid).lean();
                                                                        return responseManager.onSuccess('Blog data updated successfully...', updatedblogdata, res);
                                                                    })().catch((error) => { return responseManager.onError(error, res); });
                                                                }).catch((error) => {
                                                                    return responseManager.onError(error, res);
                                                                });
                                                            } else {
                                                                return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                                            }
                                                        } else {
                                                            return responseManager.badrequest({ message: 'Please upload valid file for blog, allowed files are photos or videos...!' }, res);
                                                        }
                                                    } else {
                                                        return responseManager.badrequest({ message: 'Please upload valid file to update blog data...!' }, res);
                                                    }
                                                } else {
                                                    let obj = {
                                                        en_title: en_title,
                                                        category: new mongoose.Types.ObjectId(categoryid),
                                                        en_brief: en_brief,
                                                        en_content: en_content,
                                                        en_author: en_author,
                                                        seo_title: seo_title,
                                                        seo_description: seo_description,
                                                        search_tag: (search_tag && search_tag.trim() != '') ? search_tag : '',
                                                        updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                    };
                                                    await primary.model(constants.MODELS.blogs, blogModel).findByIdAndUpdate(blogid, obj);
                                                    let updatedblogdata = await primary.model(constants.MODELS.blogs, blogModel).findById(blogid).lean();
                                                    return responseManager.onSuccess('Blog data updated successfully...', updatedblogdata, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Blog search tag already exist...!' }, res);
                                            }
                                        } else {
                                            let checkExist = await primary.model(constants.MODELS.blogs, blogModel).findOne({ search_tag: search_tag }).lean();
                                            if (checkExist == null) {
                                                if (req.file) {
                                                    if (req.file.mimetype) {
                                                        if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                                            let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                                            if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                                                awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'blogs').then((result) => {
                                                                    (async () => {
                                                                        let obj = {
                                                                            en_title: en_title,
                                                                            media: result.data.Key,
                                                                            mediatype: 'image',
                                                                            category: new mongoose.Types.ObjectId(categoryid),
                                                                            en_brief: en_brief,
                                                                            en_content: en_content,
                                                                            en_author: en_author,
                                                                            search_tag: (search_tag && search_tag.trim() != '') ? search_tag : '',
                                                                            seo_title: seo_title,
                                                                            seo_description: seo_description,
                                                                            status: true,
                                                                            createBy: new mongoose.Types.ObjectId(adminData._id),
                                                                            updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                                                        };
                                                                        let BlogData = await primary.model(constants.MODELS.blogs, blogModel).create(obj);
                                                                        return responseManager.onSuccess('Blog added successfully...', BlogData, res);
                                                                    })().catch((error) => { return responseManager.onError(error, res); });
                                                                }).catch((error) => {
                                                                    return responseManager.onError(error, res);
                                                                });
                                                            } else {
                                                                return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                                                            }
                                                        } else if (allowedContentTypes.videoarray.includes(req.file.mimetype)) {
                                                            let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                                            if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO) {
                                                                awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'blogs').then((result) => {
                                                                    (async () => {
                                                                        let obj = {
                                                                            en_title: en_title,
                                                                            media: result.data.Key,
                                                                            mediatype: 'video',
                                                                            category: new mongoose.Types.ObjectId(categoryid),
                                                                            en_brief: en_brief,
                                                                            en_content: en_content,
                                                                            en_author: en_author,
                                                                            search_tag: (search_tag && search_tag.trim() != '') ? search_tag : '',
                                                                            seo_title: seo_title,
                                                                            seo_description: seo_description,
                                                                            status: true,
                                                                            createBy: new mongoose.Types.ObjectId(adminData._id),
                                                                            updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                                                        };
                                                                        let BlogData = await primary.model(constants.MODELS.blogs, blogModel).create(obj);
                                                                        return responseManager.onSuccess('Blog added successfully...', BlogData, res);
                                                                    })().catch((error) => { return responseManager.onError(error, res); });
                                                                }).catch((error) => {
                                                                    return responseManager.onError(error, res);
                                                                });
                                                            } else {
                                                                return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                                            }
                                                        } else {
                                                            return responseManager.badrequest({ message: 'Please upload valid file for blog, allowed files are photos or videos...!' }, res);
                                                        }
                                                    } else {
                                                        return responseManager.badrequest({ message: 'Please upload blog file...!' }, res);
                                                    }
                                                } else {
                                                    return responseManager.badrequest({ message: 'Please upload blog file...!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Blog search tag already exist...!' }, res);
                                            }
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Invalid blog seo description...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Invalid blog seo title...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid author in english to add or update blog...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid english content to add or update blog...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid english brief to add or update blog...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid blog category...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid title in english...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}