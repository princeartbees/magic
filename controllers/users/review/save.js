const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const reviewModel = require('../../../models/reviews.model');
const variantModel = require('../../../models/variants.model');
const orderModel = require('../../../models/orders.model');
const allowedContentTypes = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
const async = require('async');
// exports.saveCtrl = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let { productid, rating, description } = req.body;
//     if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
//         if (userData && userData != null) {
//             if (productid && productid.trim() != '' && productid != null && mongoose.Types.ObjectId.isValid(productid)) {
//                 if (!(isNaN(rating)) && Number.isInteger(rating) && rating >= 0 && rating <= 5) {
//                     if (description && description.trim() != '' && description != null && description.length <= 2000) {
//                         let productData = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
//                         if (productData && productData != null && productData.status === true) {
//                             let variantIds = [];
//                             let x = 0;
//                             let variantData = await primary.model(constants.MODELS.variant, variantModel).find({ productId: new mongoose.Types.ObjectId(productid), status: true }).select('_id').lean();
//                             variantData.forEach((variant) => {
//                                 variantIds.push(variant._id.toString());
//                             });
//                             let orderData = await primary.model(constants.MODELS.order, orderModel).find({
//                                 createBy: new mongoose.Types.ObjectId(userData._id)
//                             }).select('variants').lean();
//                             if (orderData && orderData.length > 0) {
//                                 async.forEachSeries(orderData, (order, next_order) => {
//                                     async.forEachSeries(order.variants, (variant, next_variant) => {
//                                         if (variantIds.includes(variant.variantId.toString())) {
//                                             x = 1;
//                                         }
//                                         next_variant();
//                                     }, () => {
//                                         next_order();
//                                     })
//                                 }, async () => {
//                                     if (x == 1) {
//                                         let reviewDetails = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ createBy: new mongoose.Types.ObjectId(userData._id), productId: new mongoose.Types.ObjectId(productid) });
//                                         let reviewNo = parseInt(reviewDetails + 1);
//                                         if (reviewDetails) {
//                                             let updateallRating = await primary.model(constants.MODELS.review, reviewModel).updateMany({ createBy: new mongoose.Types.ObjectId(userData._id), productId: new mongoose.Types.ObjectId(productid) }, { total_review: reviewNo });
//                                         }
//                                         let obj = {
//                                             productId: new mongoose.Types.ObjectId(productid),
//                                             rating: parseInt(rating),
//                                             description: description,
//                                             reviewNo: reviewNo,
//                                             total_review: reviewNo,
//                                             createBy: new mongoose.Types.ObjectId(userData._id),
//                                             createAtTimestamp: Date.now(),
//                                         };
//                                         let reviewData = await primary.model(constants.MODELS.review, reviewModel).create(obj);
//                                         let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
//                                             { $match: { productId: new mongoose.Types.ObjectId(productid) } },
//                                             { $group: { _id: null, totalrating: { $sum: '$rating' } } }
//                                         ]);
//                                         let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ productId: new mongoose.Types.ObjectId(productid) });
//                                         let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
//                                         let updateProduct = await primary.model(constants.MODELS.product, productModel).findByIdAndUpdate(productid, { averageRating: averageRating });
//                                         return responseManager.onSuccess('Review add successfully...', 1, res);
//                                     } else {
//                                         return responseManager.badrequest({ message: 'You cannot review this product because you have not purchased this product' }, res);
//                                     }
//                                 });
//                             } else {
//                                 return responseManager.badrequest({ message: 'You cannot review this product because you have not purchased this product' }, res);
//                             }
//                         } else {
//                             return responseManager.badrequest({ message: 'Invalid product to add review...!' }, res);
//                         }
//                     } else {
//                         return responseManager.badrequest({ message: 'Invalid description to add review...!' }, res);
//                     }
//                 } else {
//                     return responseManager.badrequest({ message: 'Invalid rating to add review...!' }, res);
//                 }
//             } else {
//                 return responseManager.badrequest({ message: 'Invalid product to add review...!' }, res);
//             }
//         } else {
//             return responseManager.unauthorisedRequest(res);
//         }
//     } else {
//         return responseManager.unauthorisedRequest(res);
//     }
// }
exports.savereview = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        const { variantid, rating, title, description } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (variantid && variantid.trim() != '' && variantid != null && mongoose.Types.ObjectId.isValid(variantid)) {
                if (rating && rating != null && rating != undefined) {
                    let checkExist = await primary.model(constants.MODELS.review, reviewModel).findOne({ variantid: new mongoose.Types.ObjectId(variantid), createBy: new mongoose.Types.ObjectId(userData._id) }).lean();
                    if (checkExist == null) {
                        if (req.files) {
                            let flag = 0;
                            let orderData = await primary.model(constants.MODELS.order, orderModel).find({ fullfill_status: { $ne: 'cancelled' }, createBy: new mongoose.Types.ObjectId(userData._id) }).lean();
                            if (orderData && orderData.length > 0) {
                                async.forEachSeries(orderData, (order, next_order) => {
                                    let variantStatus = order.variants.some((obj) => obj.variantId.toString() === variantid.toString());
                                    if (variantStatus) {
                                        flag = 1;
                                    }
                                    next_order();
                                }, () => {
                                    if (flag == 1) {
                                        let uploadpaths = [];
                                        async.forEachSeries(req.files, (file, next_file) => {
                                            if (allowedContentTypes.imagearray.includes(file.mimetype)) {
                                                let sizeOfImageInMB = parseFloat(parseFloat(file.size) / 1048576);
                                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                                    awsCloud.saveToS3(file.buffer, userData._id.toString(), file.mimetype, 'review').then((result) => {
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
                                                        awsCloud.saveToS3(file.buffer, userData._id.toString(), file.mimetype, 'review').then((result) => {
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
                                                        awsCloud.saveToS3Multipart(file.buffer, userData._id.toString(), file.mimetype, 'review').then((result) => {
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
                                                variantid: new mongoose.Types.ObjectId(variantid),
                                                rating: parseInt(rating),
                                                media: uploadpaths,
                                                title: (title && title.trim() != '') ? title : '',
                                                description: (description && description.trim() != '') ? description : '',
                                                createBy: new mongoose.Types.ObjectId(userData._id),
                                                createAtTimestamp: parseInt(Date.now() + 19800000)
                                            }
                                            await primary.model(constants.MODELS.review, reviewModel).create(obj);
                                            let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                                { $match: { variantid: new mongoose.Types.ObjectId(variantid) } },
                                                { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                            ]);
                                            let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variantid) });
                                            let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
                                            await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantid, { averageRating: averageRating });
                                            return responseManager.onSuccess('Review added successfully...', 1, res);
                                        });
                                    } else {
                                        return responseManager.badrequest({ message: 'You cannot review this product because you have not purchased this product' }, res);
                                    }
                                });
                            } else {
                                return responseManager.badrequest({ message: 'You cannot review this product because you have not purchased this product' }, res);
                            }

                        } else {
                            let flag = 0;
                            let orderData = await primary.model(constants.MODELS.order, orderModel).find({ fullfill_status: { $ne: 'cancelled' }, createBy: new mongoose.Types.ObjectId(userData._id) }).lean();
                            if (orderData && orderData.length > 0) {
                                async.forEachSeries(orderData, (order, next_order) => {
                                    let variantStatus = order.variants.some((obj) => obj.variantId.toString() === variantid.toString());
                                    if (variantStatus) {
                                        flag = 1;
                                    }
                                    next_order();
                                }, async () => {
                                    if (flag == 1) {
                                        let obj = {
                                            variantid: new mongoose.Types.ObjectId(variantid),
                                            rating: parseInt(rating),
                                            title: (title && title.trim() != '') ? title : '',
                                            description: (description && description.trim() != '') ? description : '',
                                            createBy: new mongoose.Types.ObjectId(userData._id),
                                            createAtTimestamp: parseInt(Date.now() + 19800000)
                                        }
                                        await primary.model(constants.MODELS.review, reviewModel).create(obj);
                                        let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                            { $match: { variantid: new mongoose.Types.ObjectId(variantid) } },
                                            { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                        ]);
                                        let totalDocs = parseInt(await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variantid) }));
                                        let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
                                        await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantid, { averageRating: averageRating });
                                        return responseManager.onSuccess('Review added successfully...', 1, res);
                                    } else {
                                        return responseManager.badrequest({ message: 'You cannot review this product because you have not purchased this product' }, res);
                                    }
                                });
                            } else {
                                return responseManager.badrequest({ message: 'You cannot review this product because you have not purchased this product' }, res);
                            }
                        }
                    } else {
                        return responseManager.badrequest({ message: 'You have already rate this product...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid rating to add review...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid variant id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}