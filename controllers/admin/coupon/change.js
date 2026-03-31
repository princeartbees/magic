const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const couponModel = require('../../../models/coupons.model');
exports.changeStatus = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { couponid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (couponid && couponid.trim() != '' && couponid != null && mongoose.Types.ObjectId.isValid(couponid)) {
                let couponData = await primary.model(constants.MODELS.coupon, couponModel).findById(couponid).lean();
                if (couponData && couponData != null) {
                    let obj = {
                        status: (couponData.status === true) ? false : true
                    };
                    let update = await primary.model(constants.MODELS.coupon, couponModel).findByIdAndUpdate(couponData._id, obj);
                    return responseManager.onSuccess('Coupon status changed successfully...', 1, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid couponId...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid couponId...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}