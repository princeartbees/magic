const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const expensecategoryModel = require('../../../models/expensecategories.model');
exports.changeStatus = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { expensecategoryid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (expensecategoryid && expensecategoryid.trim() != '' && expensecategoryid != null && mongoose.Types.ObjectId.isValid(expensecategoryid)) {
                let expensecategoryData = await primary.model(constants.MODELS.expensecategories, expensecategoryModel).findById(expensecategoryid).lean();
                if (expensecategoryData && expensecategoryData != null) {
                    let obj = {
                        status : (expensecategoryData.status === true) ? false : true
                    };
                    await primary.model(constants.MODELS.expensecategories, expensecategoryModel).findByIdAndUpdate(expensecategoryid,obj);
                    let updatedcategory = await primary.model(constants.MODELS.expensecategories, expensecategoryModel).findById(expensecategoryid).lean();
                    return responseManager.onSuccess('ExpenseCategory status change successfully...',updatedcategory,res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid expenseCategory id...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid expenseCategory id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}