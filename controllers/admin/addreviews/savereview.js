const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const reviewModel = require('../../../models/reviews.model');
const variantModel = require('../../../models/variants.model');
exports.savereview = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        const { reviewid, variantid, media, rating, title, description, userid, review_date } = req.body;
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (variantid && variantid.trim() != '' && variantid != null && mongoose.Types.ObjectId.isValid(variantid)) {
                if (rating && rating != null && rating != undefined) {
                    if (userid && userid.trim() != '' && mongoose.Types.ObjectId.isValid(userid)) {
                        if (review_date && review_date.trim() != '' && review_date != null) {
                            const start_date = review_date.split('-');
                            const createAtTimestamp = parseInt(new Date(start_date[2] + '-' + start_date[1] + '-' + start_date[0] + 'T00:00:00.000Z').getTime());
                            if(createAtTimestamp && createAtTimestamp != null && createAtTimestamp != undefined){
                                if (reviewid && mongoose.Types.ObjectId.isValid(reviewid)) {
                                    let obj = {
                                        rating: parseInt(rating),
                                        media: media,
                                        title: (title && title.trim() != '') ? title : '',
                                        description: (description && description.trim() != '') ? description : '',
                                        createAtTimestamp: createAtTimestamp
                                    }
                                    await primary.model(constants.MODELS.review, reviewModel).findByIdAndUpdate(reviewid, obj);
                                    let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                                        { $match: { variantid: new mongoose.Types.ObjectId(variantid) } },
                                        { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                                    ]);
                                    let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variantid) });
                                    let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
                                    await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(variantid, { averageRating: averageRating });
                                    return responseManager.onSuccess('Review updated successfully...', 1, res);
                                } else {
                                    let checkexist = await primary.model(constants.MODELS.review, reviewModel).findOne({ variantid: new mongoose.Types.ObjectId(variantid), createBy: new mongoose.Types.ObjectId(userid) }).lean();
                                    if (checkexist && checkexist != null) {
                                        return responseManager.badrequest({ message: 'You have already rate this product...!' }, res);
                                    } else {
                                        let obj = {
                                            variantid: new mongoose.Types.ObjectId(variantid),
                                            rating: parseInt(rating),
                                            media: media,
                                            title: (title && title.trim() != '') ? title : '',
                                            description: (description && description.trim() != '') ? description : '',
                                            createBy: new mongoose.Types.ObjectId(userid),
                                            createAtTimestamp: createAtTimestamp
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
                                    }
                                }
                            }else{
                                return responseManager.badrequest({message : 'Invalid review_date...!'}, res);
                            }
                        }else{
                            return responseManager.badrequest({message : 'Invalid review_date...!'}, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid user...!' }, res);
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