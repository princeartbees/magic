const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productbenefitsModel = require('../../../models/productbenefits.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
exports.saveProductBenefitsData = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { productbenefitsid, en_title, gu_title, hi_title, mr_title, islanding } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (en_title && en_title.trim() != '' && en_title != null) {
                if (gu_title && gu_title.trim() != '' && gu_title != null) {
                    if (hi_title && hi_title.trim() != '' && hi_title != null) {
                        if (mr_title && mr_title.trim() != '' && mr_title != null) {
                            if (islanding == 'true' || islanding == 'false') {
                                if (productbenefitsid && productbenefitsid != null && mongoose.Types.ObjectId.isValid(productbenefitsid)) {
                                    if (req.file) {
                                        if (req.file.mimetype) {
                                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'productbenefits').then((result) => {
                                                        (async () => {
                                                            let obj = {
                                                                en_title: en_title.trim(),
                                                                gu_title: gu_title.trim(),
                                                                hi_title: hi_title.trim(),
                                                                mr_title: mr_title.trim(),
                                                                media: result.data.Key,
                                                                mediatype: 'image',
                                                                islanding: islanding,
                                                                updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                                            };
                                                            await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findByIdAndUpdate(productbenefitsid, obj);
                                                            let productbenefitsdata = await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findById(productbenefitsid).lean();
                                                            return responseManager.onSuccess('Product Benefits data updated successfully...', productbenefitsdata, res);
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
                                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'productbenefits').then((result) => {
                                                        (async () => {
                                                            let obj = {
                                                                en_title: en_title.trim(),
                                                                gu_title: gu_title.trim(),
                                                                hi_title: hi_title.trim(),
                                                                mr_title: mr_title.trim(),
                                                                media: result.data.Key,
                                                                mediatype: 'video',
                                                                islanding: islanding,
                                                                updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                                            };
                                                            await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findByIdAndUpdate(productbenefitsid, obj);
                                                            let productbenefitsdata = await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findById(productbenefitsid).lean();
                                                            return responseManager.onSuccess('Product Benefits data updated successfully...', productbenefitsdata, res);
                                                        })().catch((error) => { return responseManager.onError(error, res); });
                                                    }).catch((error) => {
                                                        return responseManager.onError(error, res);
                                                    });
                                                } else {
                                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Please upload valid file for product Benefits, allowed files are photos or videos...!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Please upload valid file to update product Benefits data...!' }, res);
                                        }
                                    } else {
                                        let obj = {
                                            en_title: en_title.trim(),
                                            gu_title: gu_title.trim(),
                                            hi_title: hi_title.trim(),
                                            mr_title: mr_title.trim(),
                                            islanding: islanding,
                                            updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                        };
                                        await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findByIdAndUpdate(productbenefitsid, obj);
                                        let productbenefitsdata = await primary.model(constants.MODELS.productbenefits, productbenefitsModel).findById(productbenefitsid).lean();
                                        return responseManager.onSuccess('Product Benefits data updated successfully...', productbenefitsdata, res);
                                    }
                                } else {
                                    if (req.file) {
                                        if (req.file.mimetype) {
                                            if (allowedContentTypes.imagearray.includes(req.file.mimetype)) {
                                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'productbenefits').then((result) => {
                                                        (async () => {
                                                            let obj = {
                                                                en_title: en_title.trim(),
                                                                gu_title: gu_title.trim(),
                                                                hi_title: hi_title.trim(),
                                                                mr_title: mr_title.trim(),
                                                                status: true,
                                                                media: result.data.Key,
                                                                mediatype: 'image',
                                                                islanding: islanding,
                                                                createBy: new mongoose.Types.ObjectId(adminData._id),
                                                                updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                                            };
                                                            let productbenefitsData = await primary.model(constants.MODELS.productbenefits, productbenefitsModel).create(obj);
                                                            return responseManager.onSuccess('Product Benefits added successfully...', productbenefitsData, res);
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
                                                    awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'productbenefits').then((result) => {
                                                        (async () => {
                                                            let obj = {
                                                                en_title: en_title.trim(),
                                                                gu_title: gu_title.trim(),
                                                                hi_title: hi_title.trim(),
                                                                mr_title: mr_title.trim(),
                                                                status: true,
                                                                media: result.data.Key,
                                                                mediatype: 'video',
                                                                islanding: islanding,
                                                                createBy: new mongoose.Types.ObjectId(adminData._id),
                                                                updatedBy: new mongoose.Types.ObjectId(adminData._id),
                                                            };
                                                            let productbenefitsData = await primary.model(constants.MODELS.productbenefits, productbenefitsModel).create(obj);
                                                            return responseManager.onSuccess('Product Benefits added successfully...', productbenefitsData, res);
                                                        })().catch((error) => { return responseManager.onError(error, res); });
                                                    }).catch((error) => {
                                                        return responseManager.onError(error, res);
                                                    });
                                                } else {
                                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_VIDEO + 'MB, please try again...!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Please upload valid file for Product Benefits, allowed files are photos or videos...!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Please upload Product Benefits file...!' }, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Please upload Product Benefits file...!' }, res);
                                    }
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid islanding status...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid title in marathi...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid title in hindi...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid title in gujarati...!' }, res);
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