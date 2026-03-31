const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const blogcategoryModel = require('../../../models/blogcategories.model');
exports.getoneblogCategory = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let {categoryid} = req.body;
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if(adminData && adminData != null && adminData.status === true){
            if(categoryid && categoryid != null && categoryid.trim() != '' && mongoose.Types.ObjectId.isValid(categoryid)){
                let categoryData = await primary.model(constants.MODELS.blogcategories, blogcategoryModel).findById(categoryid).lean();
                if(categoryData && categoryData != null){
                    return responseManager.onSuccess('Blog Category data...',categoryData, res);
                }else{
                    return responseManager.badrequest({message : 'Category not exist...!'}, res);
                }
            }else{
                return responseManager.badrequest({message : 'Invalid category details...!'}, res);
            }
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}