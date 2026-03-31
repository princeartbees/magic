const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const helper = require('../../../utilities/helper');
const async = require('async');
exports.saveorderremark = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { orderid, remark } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (orderid && orderid.trim() != '' && orderid != null && mongoose.Types.ObjectId.isValid(orderid)) {
                let orderData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).lean();
                if (orderData && orderData != null) {
                    if (remark && remark != null && remark != undefined && remark.trim() != '') {
                        await primary.model(constants.MODELS.order, orderModel).findByIdAndUpdate(orderid, { remark: remark });
                        let updatedData = await primary.model(constants.MODELS.order, orderModel).findById(orderid).lean();
                        return responseManager.onSuccess('Remark save successfully...', updatedData, res);
                    } else {
                        return responseManager.badrequest({ message: 'Invalid remark, Please provide valid remark and try again...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid order id, Please provide valid order id and try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid order id, Please provide valid order id and try again...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
