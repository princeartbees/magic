const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const blogcategoryModel = require('../../../models/blogcategories.model');
exports.saveCategory = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { categoryid, name, description } = req.body;
    if (req.token.adminId && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (name && name.trim() != '' && name != null) {
                if (categoryid && categoryid.trim() != '' && mongoose.Types.ObjectId.isValid(categoryid)) {
                    let categoryExist = await primary.model(constants.MODELS.blogcategories, blogcategoryModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(categoryid) }, name: name }).lean();
                    if (categoryExist && categoryExist != null) {
                        return responseManager.badrequest({ message: 'Blog Category already exist' }, res);
                    } else {
                        let updateobj = {
                            name: name,
                            description: (description && description.trim() != '') ? description : '',
                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                        };
                        await primary.model(constants.MODELS.blogcategories, blogcategoryModel).findByIdAndUpdate(categoryid, updateobj);
                        let updateCategorydata = await primary.model(constants.MODELS.blogcategories, blogcategoryModel).findById(categoryid).lean();
                        return responseManager.onSuccess('Blog Category updated successfully...', updateCategorydata, res);
                    }
                } else {
                    let categoryExist = await primary.model(constants.MODELS.blogcategories, blogcategoryModel).findOne({ name: name }).lean();
                    if (categoryExist && categoryExist != null) {
                        return responseManager.badrequest({ message: 'Blog Category already exist' }, res);
                    }else{
                        let obj = {
                            name: name,
                            description: (description && description.trim() != '') ? description : '',
                            createdBy: new mongoose.Types.ObjectId(adminData._id),
                            updatedBy: new mongoose.Types.ObjectId(adminData._id),
                        };
                        let newCategory = await primary.model(constants.MODELS.blogcategories, blogcategoryModel).create(obj);
                        return responseManager.onSuccess('Blog Category added successfully...', newCategory, res);
                    }
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid name to add blog category...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}