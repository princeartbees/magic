const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const variantModel = require('../../../models/variants.model');
const userModel = require('../../../models/users.model');
const reviewModel = require('../../../models/reviews.model');
const async = require('async');
exports.withOutpagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { variantid, rating, sorting } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (variantid && variantid.trim() != '' && variantid != null && mongoose.Types.ObjectId.isValid(variantid)) {
        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
        if (variantData && variantData != null && variantData.status === true) {
            let filter = {};
            let sortingfilter = {};
            if (rating && !(isNaN(rating)) && Number.isInteger(rating)) {
                filter.rating = rating;
            }
            if (sorting && sorting.trim() != '') {
                let date = new Date();
                if (sorting == 'TM') {
                    const startOfMonthObj = new Date(date.getFullYear(), date.getMonth(), 1);
                    const endOfMonthObj = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
                    let startTimestamp = parseInt(startOfMonthObj.getTime());
                    let endTimestamp = parseInt(endOfMonthObj.getTime());
                    sortingfilter =  {$and : [{createAtTimestamp : {$gte : startTimestamp}}, {createAtTimestamp : {$lte : endTimestamp}}]}
                } else if (sorting == 'LM') {
                    const startOfMonthObj = new Date(date.getFullYear(), date.getMonth() - 1, 1);
                    const endOfMonthObj = new Date(date.getFullYear(), date.getMonth(), 0, 23, 59, 59);
                    let startTimestamp = parseInt(startOfMonthObj.getTime());
                    let endTimestamp = parseInt(endOfMonthObj.getTime());
                    sortingfilter =  {$and : [{createAtTimestamp : {$gte : startTimestamp}}, {createAtTimestamp : {$lte : endTimestamp}}]}
                } else if (sorting == 'LSM') {
                    const startOfMonthObj = new Date(date.getFullYear(), date.getMonth() - 5, 1);
                    const endOfMonthObj = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
                    let startTimestamp = parseInt(startOfMonthObj.getTime());
                    let endTimestamp = parseInt(endOfMonthObj.getTime());
                    sortingfilter =  {$and : [{createAtTimestamp : {$gte : startTimestamp}}, {createAtTimestamp : {$lte : endTimestamp}}]}
                } else if (sorting == 'TY') {
                    const startOfMonthObj = new Date(date.getFullYear(), 0, 1);
                    const endOfMonthObj = new Date(date.getFullYear(), 12, 0, 23, 59, 59);
                    let startTimestamp = parseInt(startOfMonthObj.getTime());
                    let endTimestamp = parseInt(endOfMonthObj.getTime());
                    sortingfilter =  {$and : [{createAtTimestamp : {$gte : startTimestamp}}, {createAtTimestamp : {$lte : endTimestamp}}]}
                }
            }
            let reviewData = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid), ...filter, ...sortingfilter }).populate({
                path: 'createBy',
                model: primary.model(constants.MODELS.users, userModel),
                select: "profile_pic fullname"
            }).sort({ createAtTimestamp : -1 }).select("rating media title description createAtTimestamp").lean();
            let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variantid) });
            let ratingobj = {};
            if (totalDocs && totalDocs > 0) {
                let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                    { $match: { variantid: new mongoose.Types.ObjectId(variantid) } },
                    { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                ]);
                // let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variantid) });
                let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
                ratingobj.averageRating = averageRating;
            } else {
                ratingobj.averageRating = 0;
            }
            let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid) }).select('rating').lean();
            let allmedia = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid) }).select('media').lean();
            let totalFiveRating = allRating.filter(d => d.rating == 5).length;
            let totalFourRating = allRating.filter(d => d.rating == 4).length;
            let totalThreeRating = allRating.filter(d => d.rating == 3).length;
            let totalTwoRating = allRating.filter(d => d.rating == 2).length;
            let totalOneRating = allRating.filter(d => d.rating == 1).length;
            let totalRatingcount = parseInt(allRating.length);
            ratingobj.fiveRating = parseInt(parseFloat(totalFiveRating / totalRatingcount) * 100);
            ratingobj.fourRating = parseInt(parseFloat(totalFourRating / totalRatingcount) * 100);
            ratingobj.threeRating = parseInt(parseFloat(totalThreeRating / totalRatingcount) * 100);
            ratingobj.twoRating = parseInt(parseFloat(totalTwoRating / totalRatingcount) * 100);
            ratingobj.oneRating = parseInt(parseFloat(totalOneRating / totalRatingcount) * 100);
            ratingobj.totalRatingcount = parseInt(totalRatingcount);
            ratingobj.globalRatings = parseInt(parseInt(totalFiveRating * 5) + parseInt(totalFourRating * 4) + parseInt(totalThreeRating * 3) + parseInt(totalTwoRating * 2) + parseInt(totalOneRating * 1));
            let obj = {
                reviewData: reviewData,
                ratingobj: ratingobj,
                allmedia: allmedia
            };
            return responseManager.onSuccess('Review data...', obj, res);
        } else {
            return responseManager.badrequest({ message: 'Invalid variant to get review...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid variant to get review...!' }, res);
    }
}
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let { page, limit, variantid, rating, sorting } = req.body;
    if (variantid && variantid.trim() != '' && variantid != null && mongoose.Types.ObjectId.isValid(variantid)) {
        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
        if (variantData && variantData != null && variantData.status === true) {
            let filter = {};
            let sortingfilter = {};
            if (rating && !(isNaN(rating)) && Number.isInteger(rating)) {
                filter.rating = rating;
            }
            if (sorting && sorting.trim() != '') {
                let date = new Date();
                if (sorting == 'TM') {
                    const startOfMonthObj = new Date(date.getFullYear(), date.getMonth(), 1);
                    const endOfMonthObj = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
                    let startTimestamp = parseInt(startOfMonthObj.getTime());
                    let endTimestamp = parseInt(endOfMonthObj.getTime());
                    sortingfilter =  {$and : [{createAtTimestamp : {$gte : startTimestamp}}, {createAtTimestamp : {$lte : endTimestamp}}]}
                } else if (sorting == 'LM') {
                    const startOfMonthObj = new Date(date.getFullYear(), date.getMonth() - 1, 1);
                    const endOfMonthObj = new Date(date.getFullYear(), date.getMonth(), 0, 23, 59, 59);
                    let startTimestamp = parseInt(startOfMonthObj.getTime());
                    let endTimestamp = parseInt(endOfMonthObj.getTime());
                    sortingfilter =  {$and : [{createAtTimestamp : {$gte : startTimestamp}}, {createAtTimestamp : {$lte : endTimestamp}}]}
                } else if (sorting == 'LSM') {
                    const startOfMonthObj = new Date(date.getFullYear(), date.getMonth() - 5, 1);
                    const endOfMonthObj = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
                    let startTimestamp = parseInt(startOfMonthObj.getTime());
                    let endTimestamp = parseInt(endOfMonthObj.getTime());
                    sortingfilter =  {$and : [{createAtTimestamp : {$gte : startTimestamp}}, {createAtTimestamp : {$lte : endTimestamp}}]}
                } else if (sorting == 'TY') {
                    const startOfMonthObj = new Date(date.getFullYear(), 0, 1);
                    const endOfMonthObj = new Date(date.getFullYear(), 12, 0, 23, 59, 59);
                    let startTimestamp = parseInt(startOfMonthObj.getTime());
                    let endTimestamp = parseInt(endOfMonthObj.getTime());
                    sortingfilter =  {$and : [{createAtTimestamp : {$gte : startTimestamp}}, {createAtTimestamp : {$lte : endTimestamp}}]}
                }
            }
            primary.model(constants.MODELS.review, reviewModel).paginate({
                variantid: new mongoose.Types.ObjectId(variantid),
                ...filter,
                ...sortingfilter
            }, {
                page,
                limit: parseInt(limit),
                populate: {
                    path: 'createBy',
                    model: primary.model(constants.MODELS.users, userModel),
                    select: "profile_pic fullname"
                },
                sort: { createAtTimestamp : -1 },
                select: "rating media title description createAtTimestamp",
                lean: true
            }).then(async (reviewData) => {
                let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variantid) });
                if (totalDocs && totalDocs > 0) {
                    let totalReview = await primary.model(constants.MODELS.review, reviewModel).aggregate([
                        { $match: { variantid: new mongoose.Types.ObjectId(variantid) } },
                        { $group: { _id: null, totalrating: { $sum: '$rating' } } }
                    ]);
                    // let totalDocs = await primary.model(constants.MODELS.review, reviewModel).countDocuments({ variantid: new mongoose.Types.ObjectId(variantid) });
                    let averageRating = parseFloat(parseFloat(totalReview[0].totalrating / totalDocs).toFixed(1));
                    reviewData.averageRating = averageRating;
                } else {
                    reviewData.averageRating = 0;
                }
                let allRating = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid) }).select('rating').lean();
                let allmedia = await primary.model(constants.MODELS.review, reviewModel).find({ variantid: new mongoose.Types.ObjectId(variantid) }).select('media').lean();
                let totalFiveRating = allRating.filter(d => d.rating == 5).length;
                let totalFourRating = allRating.filter(d => d.rating == 4).length;
                let totalThreeRating = allRating.filter(d => d.rating == 3).length;
                let totalTwoRating = allRating.filter(d => d.rating == 2).length;
                let totalOneRating = allRating.filter(d => d.rating == 1).length;
                let totalRatingcount = parseInt(allRating.length);
                reviewData.fiveRating = parseInt(parseFloat(totalFiveRating / totalRatingcount) * 100);
                reviewData.fourRating = parseInt(parseFloat(totalFourRating / totalRatingcount) * 100);
                reviewData.threeRating = parseInt(parseFloat(totalThreeRating / totalRatingcount) * 100);
                reviewData.twoRating = parseInt(parseFloat(totalTwoRating / totalRatingcount) * 100);
                reviewData.oneRating = parseInt(parseFloat(totalOneRating / totalRatingcount) * 100);
                reviewData.totalRatingcount = parseInt(totalRatingcount);
                reviewData.globalRatings = parseInt(parseInt(totalFiveRating * 5) + parseInt(totalFourRating * 4) + parseInt(totalThreeRating * 3) + parseInt(totalTwoRating * 2) + parseInt(totalOneRating * 1));
                reviewData.allmedia = allmedia;
                return responseManager.onSuccess('Review data...', reviewData, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            })
        } else {
            return responseManager.badrequest({ message: 'Invalid variant to get review...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid variant to get review...!' }, res);
    }
}