const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const customerreviewModel = require('../../../models/customerreview.model');
exports.changestatus = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { reviewid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if(reviewid && reviewid.trim() != '' && reviewid != null && mongoose.Types.ObjectId.isValid(reviewid)){
                let reviewData = await primary.model(constants.MODELS.customerreviews, customerreviewModel).findById(reviewid).lean();
                let obj = {
                    status : (reviewData && reviewData.status === true) ? false : true,
                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                };
                await primary.model(constants.MODELS.customerreviews, customerreviewModel).findByIdAndUpdate(reviewid,obj);
                let updated = await primary.model(constants.MODELS.customerreviews, customerreviewModel).findById(reviewid).lean();
                return responseManager.onSuccess('Customer review updated successfully...', updated, res);
            }else{
                return responseManager.badrequest({ message: 'Invalid review id...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}