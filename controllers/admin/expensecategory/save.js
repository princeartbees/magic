const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const expensecategoryModel = require('../../../models/expensecategories.model');
exports.saveExpensecategory = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { expensecategoryid, name, description } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (name && name.trim() != '' && name != null) {
                if (expensecategoryid && expensecategoryid != null && mongoose.Types.ObjectId.isValid(expensecategoryid)) {
                        let checkExist = await primary.model(constants.MODELS.expensecategories, expensecategoryModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(expensecategoryid) }, name: name }).lean();
                        if (checkExist && checkExist != null) {
                            return responseManager.badrequest({ message: 'ExpenseCategory already exist...!' }, res);
                        } else {
                            let updateObj = {
                                name: name.trim(),
                                description: (description && description.trim() != '') ? description : '',
                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                            };
                            await primary.model(constants.MODELS.expensecategories, expensecategoryModel).findByIdAndUpdate(expensecategoryid, updateObj);
                            let expensecategory = await primary.model(constants.MODELS.expensecategories, expensecategoryModel).findById(expensecategoryid).lean();
                            return responseManager.onSuccess('ExpenseCategory updated successfully...', expensecategory, res);
                        }
                } else {
                    let checkExist = await primary.model(constants.MODELS.expensecategories, expensecategoryModel).findOne({ name: name }).lean();
                    if (checkExist && checkExist != null) {
                        return responseManager.badrequest({ message: 'ExpenseCategory already exist...!' }, res);
                    } else {
                        let obj = {
                            name: name,
                            description: (description && description.trim() != '') ? description : '',
                            createdBy: new mongoose.Types.ObjectId(adminData._id),
                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                        };
                        let newExpenseCategory = await primary.model(constants.MODELS.expensecategories, expensecategoryModel).create(obj);
                        return responseManager.onSuccess('ExpenseCategory added successfully...', newExpenseCategory, res);
                    }
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid name...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}