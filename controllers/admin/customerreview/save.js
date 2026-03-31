const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const customerreviewModel = require('../../../models/customerreview.model');
exports.savereview = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { reviewid, name, profile, beforeimage, afterimage, description, rating, date } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (name && name.trim() != '' && name != null) {
                if (profile && profile.trim() != '' && profile != null) {
                    if (beforeimage && beforeimage.trim() != '' && beforeimage != null) {
                        if (afterimage && afterimage.trim() != '' && afterimage != null) {
                            if (rating && rating.trim() != '' && rating != null) {
                                if (date && date.trim() != '' && date != null) {
                                    if(description && description.trim() != '' && description != null){
                                        if (reviewid && reviewid.trim() != '' && reviewid != null && mongoose.Types.ObjectId.isValid(reviewid)) {
                                            let updateobj = {
                                                name: name,
                                                profile: profile,
                                                beforeimage: beforeimage,
                                                afterimage: afterimage,
                                                description: description,
                                                rating: rating,
                                                date: date,
                                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                            };
                                            await primary.model(constants.MODELS.customerreviews, customerreviewModel).findByIdAndUpdate(reviewid,updateobj);
                                            let updated = await primary.model(constants.MODELS.customerreviews, customerreviewModel).findById(reviewid).lean();
                                            return responseManager.onSuccess('Customer review updated successfully...', updated, res);
                                        } else {
                                            let obj = {
                                                name: name,
                                                profile: profile,
                                                beforeimage: beforeimage,
                                                afterimage: afterimage,
                                                description: description,
                                                rating: rating,
                                                date: date,
                                                createdBy: new mongoose.Types.ObjectId(adminData._id)
                                            };
                                            let newReview = await primary.model(constants.MODELS.customerreviews, customerreviewModel).create(obj);
                                            return responseManager.onSuccess('Customer review added successfully...', newReview, res);
                                        }
                                    }else{
                                        return responseManager.badrequest({ message: 'Invalid description...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Invalid date...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid rating...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid afterimage...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid beforeimage...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid profile...!' }, res);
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