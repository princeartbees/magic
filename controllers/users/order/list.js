const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const orderModel = require('../../../models/orders.model');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            primary.model(constants.MODELS.order, orderModel).paginate({
                createBy: new mongoose.Types.ObjectId(userData._id)
            }, {
                page,
                limit: parseInt(limit),
                sort: {_id : -1},
                select: 'orderId currency fullfill_status total_quantity total_pay orderAt orderAtTimestamp deliverAt deliverAtTimestamp is_download invoice_path',
                lean: true
            }).then((orderData) => {
                return responseManager.onSuccess('Order list...', orderData, res);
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