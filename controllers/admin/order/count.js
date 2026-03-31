const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const replaceModel = require('../../../models/replace.model');
exports.countOrder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if(adminData && adminData != null && adminData.status === true){
            let pendingOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({fullfill_status : 'pending'}));
            let ready_to_shipOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({fullfill_status : 'ready_to_ship'}));
            let shippedOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({fullfill_status : 'shipped'}));
            let deliveredOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}}));
            let rtoOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({fullfill_status : 'rto'}));
            let cancelledOrder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({fullfill_status : 'cancelled'}));
            let replaceordercount = parseInt(await primary.model(constants.MODELS.replaceorders, replaceModel).countDocuments({replace_status : 'inprocess'}));
            let obj = {
                pendingOrder : parseInt(pendingOrder),
                ready_to_shipOrder : parseInt(ready_to_shipOrder),
                shippedOrder : parseInt(shippedOrder),
                deliveredOrder : parseInt(deliveredOrder),
                rtoOrder : parseInt(rtoOrder),
                cancelledOrder : parseInt(cancelledOrder),
                replaceordercount : parseInt(replaceordercount)
            };
            return responseManager.onSuccess('Order count details...',obj,res);
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}