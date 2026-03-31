const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const couponModel = require('../../../models/coupons.model');
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search, status, coupon_status, startdate, enddate } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            let currentTimestamp = parseInt(Date.now() + 19800000);
            if (startdate && startdate.trim() != '' && enddate && enddate.trim() != '') {
                const start_date = startdate.split('-');
                const end_date = enddate.split('-');
                const startDateTimestamp = parseInt(new Date(start_date[2] + '-' + start_date[1] + '-' + start_date[0] + 'T00:00:00.000Z').getTime());
                const endDateTimestamp = parseInt(new Date(end_date[2] + '-' + end_date[1] + '-' + end_date[0] + 'T23:59:59.999Z').getTime());
                if (startDateTimestamp <= endDateTimestamp) {
                    filter.starttime = { $lte: endDateTimestamp };
                    filter.endtime = { $gte: startDateTimestamp };
                }
            }
            if (status === true || status === false) {
                filter.status = status;
            }
            primary.model(constants.MODELS.coupon, couponModel).paginate({
                $or: [
                    { name: { '$regex': new RegExp(search, "i") } },
                    { coupon_code: { '$regex': new RegExp(search, "i") } }
                ],
                ...filter
            }, {
                page,
                limit: parseInt(limit),
                select: 'banner name coupon_code brief min_amount userlimit maxlimit discount_type discount starttime endtime iswebview ismobileview tc status currency',
                lean: true
            }).then((couponData) => {
                async.forEachSeries(couponData.docs, (coupon, next_coupon) => {
                    if (coupon.endtime >= currentTimestamp) {
                        coupon.coupon_status = 'Active';
                    } else {
                        coupon.coupon_status = 'Expire';
                    }
                    next_coupon();
                }, () => {
                    if (coupon_status && (coupon_status === 'Active' || coupon_status === 'Expire')) {
                        let filterData = couponData.docs.filter((coupon) => coupon.coupon_status === coupon_status);
                        couponData.docs = filterData;
                    }
                    return responseManager.onSuccess('Coupon list...', couponData, res);
                });
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}