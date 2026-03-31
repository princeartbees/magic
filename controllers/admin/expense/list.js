const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const expenseModel = require('../../../models/expense.model');
const expensecategoryModel = require('../../../models/expensecategories.model');
const paymentCategoryModel = require('../../../models/paymentcategories.model');
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { search, expensecategoryid, paymentcategoryid } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            if (expensecategoryid && expensecategoryid != null && mongoose.Types.ObjectId.isValid(expensecategoryid)) {
                filter.categoryid = new mongoose.Types.ObjectId(expensecategoryid);
            }
            if (paymentcategoryid && paymentcategoryid != null && mongoose.Types.ObjectId.isValid(paymentcategoryid)) {
                filter.paymentid = new mongoose.Types.ObjectId(paymentcategoryid);
            }
            let expenseData = await primary.model(constants.MODELS.expenses, expenseModel).find({ reason: { '$regex': new RegExp(search, "i") }, ...filter }).populate([
                { path: 'categoryid', model: primary.model(constants.MODELS.expensecategories, expensecategoryModel), select: 'name' },
                { path: 'paymentid', model: primary.model(constants.MODELS.paymenttype, paymentCategoryModel), select: 'name' }
            ]).lean();
            return responseManager.onSuccess('Expense list...', expenseData, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search, expensecategoryid, paymentcategoryid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            if (expensecategoryid && expensecategoryid != null && mongoose.Types.ObjectId.isValid(expensecategoryid)) {
                filter.categoryid = new mongoose.Types.ObjectId(expensecategoryid);
            }
            if (paymentcategoryid && paymentcategoryid != null && mongoose.Types.ObjectId.isValid(paymentcategoryid)) {
                filter.paymentid = new mongoose.Types.ObjectId(paymentcategoryid);
            }
            primary.model(constants.MODELS.expenses, expenseModel).paginate({
                reason: { '$regex': new RegExp(search, "i") },
                ...filter
            }, {
                page,
                limit: parseInt(limit),
                populate: [
                    { path: 'categoryid', model: primary.model(constants.MODELS.expensecategories, expensecategoryModel), select: 'name' },
                    { path: 'paymentid', model: primary.model(constants.MODELS.paymenttype, paymentCategoryModel), select: 'name' }
                ],
                lean: true
            }).then((expenseData) => {
                return responseManager.onSuccess('Expense list...', expenseData, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}