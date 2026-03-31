const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const expenseModel = require('../../../models/expense.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
exports.saveExpense = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { expenseid, categoryid, paymentid, amount, reason, description } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (categoryid && categoryid.trim() != '' && categoryid != null && mongoose.Types.ObjectId.isValid(categoryid)) {
                if (paymentid && paymentid != null && mongoose.Types.ObjectId.isValid(paymentid)) {
                    if (amount && amount != null && !(isNaN(amount)) && amount > 0) {
                        if (expenseid && expenseid != null && mongoose.Types.ObjectId.isValid(expenseid)) {
                            if (req.file) {
                                if (req.file.mimetype) {
                                    if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                        let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                        if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                            awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'expense').then((result) => {
                                                (async () => {
                                                    let obj = {
                                                        categoryid: new mongoose.Types.ObjectId(categoryid),
                                                        paymentid: new mongoose.Types.ObjectId(paymentid),
                                                        media: result.data.Key,
                                                        mediatype: 'image',
                                                        amount: amount,
                                                        reason: (reason && reason.trim() != '') ? reason : '',
                                                        description: (description && description.trim() != '') ? description : '',
                                                        updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                    };
                                                    await primary.model(constants.MODELS.expenses, expenseModel).findByIdAndUpdate(expenseid, obj);
                                                    let updatedexpense = await primary.model(constants.MODELS.expenses, expenseModel).findById(expenseid).lean();
                                                    return responseManager.onSuccess('Expense updated successfully...', updatedexpense, res);
                                                })().catch((error) => { return responseManager.onError(error, res); });
                                            }).catch((error) => {
                                                return responseManager.onError(error, res);
                                            });
                                        } else {
                                            return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!' }, res);
                                        }
                                    } else if (allowedContentTypes.docarray.includes(req.file.mimetype)) {
                                        let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                        if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_DOC) {
                                            awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'expense').then((result) => {
                                                (async () => {
                                                    let obj = {
                                                        categoryid: new mongoose.Types.ObjectId(categoryid),
                                                        paymentid: new mongoose.Types.ObjectId(paymentid),
                                                        media: result.data.Key,
                                                        mediatype: 'docs',
                                                        amount: amount,
                                                        reason: (reason && reason.trim() != '') ? reason : '',
                                                        description: (description && description.trim() != '') ? description : '',
                                                        updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                    };
                                                    await primary.model(constants.MODELS.expenses, expenseModel).findByIdAndUpdate(expenseid, obj);
                                                    let updatedexpense = await primary.model(constants.MODELS.expenses, expenseModel).findById(expenseid).lean();
                                                    return responseManager.onSuccess('Expense updated successfully...', updatedexpense, res);
                                                })().catch((error) => { return responseManager.onError(error, res); });
                                            }).catch((error) => {
                                                return responseManager.onError(error, res);
                                            });
                                        } else {
                                            return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_DOC+'MB, please try again...!'}, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Please upload valid file for expense, allowed files are photos or docs...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Please upload valid file to update expense data...!' }, res);
                                }
                            } else {
                                let obj = {
                                    categoryid: new mongoose.Types.ObjectId(categoryid),
                                    paymentid: new mongoose.Types.ObjectId(paymentid),
                                    amount: amount,
                                    reason: (reason && reason.trim() != '') ? reason : '',
                                    description: (description && description.trim() != '') ? description : '',
                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                };
                                await primary.model(constants.MODELS.expenses, expenseModel).findByIdAndUpdate(expenseid, obj);
                                let updatedexpense = await primary.model(constants.MODELS.expenses, expenseModel).findById(expenseid).lean();
                                return responseManager.onSuccess('Expense updated successfully...', updatedexpense, res);
                            }
                        } else {
                            if (req.file) {
                                if (req.file.mimetype) {
                                    if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                        let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                        if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                            awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'expense').then((result) => {
                                                (async () => {
                                                    let obj = {
                                                        categoryid: new mongoose.Types.ObjectId(categoryid),
                                                        paymentid: new mongoose.Types.ObjectId(paymentid),
                                                        media: result.data.Key,
                                                        mediatype: 'image',
                                                        amount: amount,
                                                        reason: (reason && reason.trim() != '') ? reason : '',
                                                        description: (description && description.trim() != '') ? description : '',
                                                        timestamp : parseInt(Date.now() + 19800000),
                                                        createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                        updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                    };
                                                    let expenseData = await primary.model(constants.MODELS.expenses, expenseModel).create(obj);
                                                    return responseManager.onSuccess('Expense added successfully...', expenseData, res);
                                                })().catch((error) => { return responseManager.onError(error, res); });
                                            }).catch((error) => {
                                                return responseManager.onError(error, res);
                                            });
                                        } else {
                                            return responseManager.badrequest({ message: 'file must be less then or equal '+ process.env.MAX_UPLOAD_SIZE_IMAGE+'MB, please try again...!'}, res);
                                        }
                                    } else if (allowedContentTypes.docarray.includes(req.file.mimetype)) {
                                        let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                        if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_DOC) {
                                            awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'expense').then((result) => {
                                                (async () => {
                                                    let obj = {
                                                        categoryid: new mongoose.Types.ObjectId(categoryid),
                                                        paymentid: new mongoose.Types.ObjectId(paymentid),
                                                        media: result.data.Key,
                                                        mediatype: 'docs',
                                                        amount: amount,
                                                        reason: (reason && reason.trim() != '') ? reason : '',
                                                        description: (description && description.trim() != '') ? description : '',
                                                        timestamp : parseInt(Date.now() + 19800000),
                                                        createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                        updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                    };
                                                    let expenseData = await primary.model(constants.MODELS.expenses, expenseModel).create(obj);
                                                    return responseManager.onSuccess('Expense added successfully...', expenseData, res);
                                                })().catch((error) => { return responseManager.onError(error, res); });
                                            }).catch((error) => {
                                                return responseManager.onError(error, res);
                                            });
                                        } else {
                                            return responseManager.badrequest({ message: 'file must be less then or equal '+process.env.MAX_UPLOAD_SIZE_DOC+'MB, please try again...!'}, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Please upload valid file for expense, allowed files are photos or docs...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Please upload valid file to add expense data...!' }, res);
                                }
                            } else {
                                let obj = {
                                    categoryid: new mongoose.Types.ObjectId(categoryid),
                                    paymentid: new mongoose.Types.ObjectId(paymentid),
                                    amount: amount,
                                    reason: (reason && reason.trim() != '') ? reason : '',
                                    description: (description && description.trim() != '') ? description : '',
                                    timestamp : parseInt(Date.now() + 19800000),
                                    createdBy: new mongoose.Types.ObjectId(adminData._id),
                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                };
                                let expense = await primary.model(constants.MODELS.expenses, expenseModel).create(obj);
                                return responseManager.onSuccess('Expense added successfully...', expense, res);
                            }
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid amount...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid paymentid...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid categoryid...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}