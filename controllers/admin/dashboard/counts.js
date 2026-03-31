const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const orderModel = require('../../../models/orders.model');
const userModel = require('../../../models/users.model');
const planModel = require('../../../models/plan.model');
const async = require('async');
exports.dashboardcounts = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let totalUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({}));
            let activeUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ status: true, email_verified: true }));
            let inactiveUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ $or: [{ status: false }, { email_verified: false }] }));
            let totalpendingOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending' }));
            let totalpendingINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'INR' }));
            let totalpendingUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'pending', currency: 'USD' }));
            let totalreadyToShipOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'ready_to_ship' }));
            let totalreadyToShipINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'ready_to_ship', currency: 'INR' }));
            let totalreadyToShipUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'ready_to_ship', currency: 'USD' }));
            let totalshippedOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'shipped' }));
            let totalshippedINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'shipped', currency: 'INR' }));
            let totalshippedUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'shipped', currency: 'USD' }));
            let totaldeliveredOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']} }));
            let totaldeliveredINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'INR' }));
            let totaldeliveredUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: {$in : ['delivered','replaceaccept', 'replacerejected']}, currency: 'USD' }));
            let totalrtoOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'rto' }));
            let totalrtoINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'rto', currency: 'INR' }));
            let totalrtoUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'rto', currency: 'USD' }));
            let totalcancelledOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'cancelled' }));
            let totalcancelledINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'cancelled', currency: 'INR' }));
            let totalcancelledUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ fullfill_status: 'cancelled', currency: 'USD' }));
            let totalpaidOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ financial_status: 'paid', replaceorder : false }));
            let totalpaidINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ financial_status: 'paid', currency: 'INR', replaceorder : false }));
            let totalpaidUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ financial_status: 'paid', currency: 'USD', replaceorder : false }));
            let totalcodOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ payment_type: 'cod', replaceorder : false, fullfill_status : {$ne : 'cancelled'} }));
            let totalcodINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ payment_type: 'cod', currency: 'INR', replaceorder : false,fullfill_status : {$ne : 'cancelled'} }));
            let totalcodUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ payment_type: 'cod', currency: 'USD', replaceorder : false,fullfill_status : {$ne : 'cancelled'} }));
            let totalrefundOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ financial_status: 'refund' }));
            let totalrefundINROrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ financial_status: 'refund', currency: 'INR' }));
            let totalrefundUSDOrders = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({ financial_status: 'refund', currency: 'USD' }));
            let totalsubscriptionplanSold = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({}));
            let totalsubscriptionplanINRSold = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({currency: 'INR'}));
            let totalsubscriptionplanUSDSold = parseInt(await primary.model(constants.MODELS.plans, planModel).countDocuments({currency: 'USD'}));
            let totalreplaceorder = parseInt(await primary.model(constants.MODELS.order, orderModel).countDocuments({replaceorder : true}));
            let obj = {
                totalUsers: parseInt(totalUsers),
                activeUsers: parseInt(activeUsers),
                inactiveUsers: parseInt(inactiveUsers),
                totalpendingOrders: parseInt(totalpendingOrders),
                totalpendingINROrders: parseInt(totalpendingINROrders),
                totalpendingUSDOrders: parseInt(totalpendingUSDOrders),
                totalreadyToShipOrders: parseInt(totalreadyToShipOrders),
                totalreadyToShipINROrders: parseInt(totalreadyToShipINROrders),
                totalreadyToShipUSDOrders: parseInt(totalreadyToShipUSDOrders),
                totalshippedOrders: parseInt(totalshippedOrders),
                totalshippedINROrders: parseInt(totalshippedINROrders),
                totalshippedUSDOrders: parseInt(totalshippedUSDOrders),
                totaldeliveredOrders: parseInt(totaldeliveredOrders),
                totaldeliveredINROrders: parseInt(totaldeliveredINROrders),
                totaldeliveredUSDOrders: parseInt(totaldeliveredUSDOrders),
                totalrtoOrders: parseInt(totalrtoOrders),
                totalrtoINROrders: parseInt(totalrtoINROrders),
                totalrtoUSDOrders: parseInt(totalrtoUSDOrders),
                totalcancelledOrders: parseInt(totalcancelledOrders),
                totalcancelledINROrders: parseInt(totalcancelledINROrders),
                totalcancelledUSDOrders: parseInt(totalcancelledUSDOrders),
                totalpaidOrders: parseInt(totalpaidOrders),
                totalpaidINROrders: parseInt(totalpaidINROrders),
                totalpaidUSDOrders: parseInt(totalpaidUSDOrders),
                totalcodOrders: parseInt(totalcodOrders),
                totalcodINROrders: parseInt(totalcodINROrders),
                totalcodUSDOrders: parseInt(totalcodUSDOrders),
                totalrefundOrders: parseInt(totalrefundOrders),
                totalrefundINROrders: parseInt(totalrefundINROrders),
                totalrefundUSDOrders: parseInt(totalrefundUSDOrders),
                totalsubscriptionplanSold: parseInt(totalsubscriptionplanSold),
                totalsubscriptionplanINRSold: parseInt(totalsubscriptionplanINRSold),
                totalsubscriptionplanUSDSold: parseInt(totalsubscriptionplanUSDSold),
                totalreplaceorder: parseInt(totalreplaceorder)
            };
            return responseManager.onSuccess('User and order count...!', obj, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};