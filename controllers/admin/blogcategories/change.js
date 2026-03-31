const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const blogcategoryModel = require('../../../models/blogcategories.model');
exports.changeblogcategory = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { categoryid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (categoryid && categoryid.trim() != '' && categoryid != null && mongoose.Types.ObjectId.isValid(categoryid)) {
                let categoryData = await primary.model(constants.MODELS.blogcategories, blogcategoryModel).findById(categoryid).lean();
                if (categoryData && categoryData != null) {
                    let updateObj = {
                        status: (categoryData.status === true) ? false : true
                    }
                    await primary.model(constants.MODELS.blogcategories, blogcategoryModel).findByIdAndUpdate(categoryid, updateObj);
                    let updateCategorydata = await primary.model(constants.MODELS.blogcategories, blogcategoryModel).findById(categoryid).lean();
                    return responseManager.onSuccess('Blog Category status updated successfully...', updateCategorydata, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid id for category details...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid id for category details...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}