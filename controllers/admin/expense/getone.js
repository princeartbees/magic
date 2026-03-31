const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const expenseModel = require('../../../models/expense.model');
const expensecategoryModel = require('../../../models/expensecategories.model');
const paymentCategoryModel = require('../../../models/paymentcategories.model');
exports.getoneexpense = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { expenseid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (expenseid && expenseid != null && mongoose.Types.ObjectId.isValid(expenseid)) {
                let expenseData = await primary.model(constants.MODELS.expenses, expenseModel).findById(expenseid).populate([
                    { path: 'categoryid', model: primary.model(constants.MODELS.expensecategories, expensecategoryModel), select: 'name' },
                    { path: 'paymentid', model: primary.model(constants.MODELS.paymenttype, paymentCategoryModel), select: 'name' }
                ]).lean();
                return responseManager.onSuccess('Expense data...', expenseData, res);
            } else {
                return responseManager.badrequest({ message: 'Invalid expense id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
