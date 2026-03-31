const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const replaceModel = require('../../../models/replace.model');
const orderModel = require('../../../models/orders.model');
const awsCloud = require('../../../utilities/aws');
const allowedContentTypes = require('../../../utilities/content-types');
const async = require('async');
exports.replaceorder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { reason, orderid, message } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (reason && reason.trim() != '' && reason != null) {
                if (orderid && orderid.trim() != '' && orderid != null && mongoose.Types.ObjectId.isValid(orderid)) {
                    let orderData = await primary.model(constants.MODELS.order, orderModel).findOne({ _id: new mongoose.Types.ObjectId(orderid), fullfill_status: 'delivered' }).lean();
                    let currentTimestamp = parseInt(Date.now() + 19800000);
                    if (orderData && orderData != null) {
                        let checkExist = await primary.model(constants.MODELS.replaceorders, replaceModel).findOne({ orderid: new mongoose.Types.ObjectId(orderid) }).lean();
                        if (checkExist == null) {
                            let timestampafter7day = parseInt(orderData.deliverAtTimestamp + 604800000);
                            if (timestampafter7day >= currentTimestamp) {
                                if (req.files) {
                                    let uploadpaths = [];
                                    async.forEachSeries(req.files, (file, next_file) => {
                                        if (allowedContentTypes.imagearray.includes(file.mimetype)) {
                                            let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
                                            if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                                awsCloud.saveToS3(file.buffer, userData._id.toString(), file.mimetype, 'replace').then((result) => {
                                                    let obj = {
                                                        path: result.data.Key,
                                                        type: 'image'
                                                    };
                                                    uploadpaths.push(obj);
                                                    next_file();
                                                }).catch((error) => {
                                                    return responseManager.onError(error, res);
                                                });
                                            } else {
                                                return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                                            }
                                        } else if (allowedContentTypes.videoarray.includes(file.mimetype)) {
                                            let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
                                            if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_VIDEO) {
                                                if (sizeOfImageInMB <= 5) {
                                                    awsCloud.saveToS3(file.buffer, userData._id.toString(), file.mimetype, 'replace').then((result) => {
                                                        let obj = {
                                                            path: result.data.Key,
                                                            type: 'video'
                                                        };
                                                        uploadpaths.push(obj);
                                                        next_file();
                                                    }).catch((error) => {
                                                        return responseManager.onError(error, res);
                                                    });
                                                } else {
                                                    awsCloud.saveToS3Multipart(file.buffer, userData._id.toString(), file.mimetype, 'replace').then((result) => {
                                                        let obj = {
                                                            path: result.data.Key,
                                                            type: 'video'
                                                        };
                                                        uploadpaths.push(obj);
                                                        next_file();
                                                    }).catch((error) => {
                                                        return responseManager.onError(error, res);
                                                    });
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Only image or video file allow...!' }, res);
                                        }
                                    }, async () => {
                                        let obj = {
                                            orderid: new mongoose.Types.ObjectId(orderid),
                                            media: uploadpaths,
                                            reason: reason,
                                            message: (message && message.trim() != '') ? message : '',
                                            createdBy: new mongoose.Types.ObjectId(userData._id),
                                            createAtTimestamp: Date.now()
                                        };
                                        let replaceorder = await primary.model(constants.MODELS.replaceorders, replaceModel).create(obj);
                                        let replaceobj = {
                                            fullfill_status: 'in_replace',
                                            replaceAt: new Date(),
                                            replaceAtTimestamp: Date.now(),
                                        };
                                        await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderid, replaceobj);
                                        return responseManager.onSuccess('Order replace request save successfully...', replaceorder, res);
                                    });
                                } else {
                                    let obj = {
                                        orderid: new mongoose.Types.ObjectId(orderid),
                                        reason: reason,
                                        message: (message && message.trim() != '') ? message : '',
                                        createdBy: new mongoose.Types.ObjectId(userData._id),
                                        createAtTimestamp: Date.now()
                                    };
                                    let replaceorder = await primary.model(constants.MODELS.replaceorders, replaceModel).create(obj);
                                    let replaceobj = {
                                        fullfill_status: 'in_replace',
                                        replaceAt: new Date(),
                                        replaceAtTimestamp: Date.now(),
                                    };
                                    await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderid, replaceobj);
                                    return responseManager.onSuccess('Order replace request save successfully...', replaceorder, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'You cannot replace order after 7 days of delivery...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'You have already send replace request...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Only delivered order replace...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid orderid...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid reason...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}