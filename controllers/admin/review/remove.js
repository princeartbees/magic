const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const reviewModel = require('../../../models/reviews.model');
const variantModel = require('../../../models/variants.model');
exports.removereview = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { reviewid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (reviewid && reviewid.trim() != '' && reviewid != null && mongoose.Types.ObjectId.isValid(reviewid)) {
                let reviewData = await primary.model(constants.MODELS.review, reviewModel).findById(reviewid).lean();
                await primary.model(constants.MODELS.review, reviewModel).findByIdAndDelete(reviewid);
                let reviewcount = await primary.model(constants.MODELS.review, reviewModel).findOne({ variantid: new mongoose.Types.ObjectId(reviewData.variantid) }).lean();
                if (reviewcount && reviewcount != null) {
                    let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                        { $match: { variantid: new mongoose.Types.ObjectId(reviewData.variantid) } },
                        { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                    ]);
                    let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(reviewData.variantid) });
                    let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
                    await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(reviewData.variantid, { averageRating: averageRating });
                    return responseManager.onSuccess('Review deleted successfully...', 1, res);
                } else {
                    await primary.model(constants.MODELS.variant, variantModel).findByIdAndUpdate(reviewData.variantid, { averageRating: 0.0 });
                    return responseManager.onSuccess('Review deleted successfully...', 1, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid review id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}