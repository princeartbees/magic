const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const helper = require('../../../utilities/helper');
const Razorpay = require('razorpay');
exports.createorder = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    const { amount, currency, receipt } = req.body;
    if (amount && amount.trim() != '' && amount != null && amount != undefined) {
        if (currency && currency.trim() != '' && currency != null && currency != undefined) {
            const razorpay = new Razorpay({
                key_id: process.env.LIVE_RAZORPAY_KEYID,      // Replace with your key_id
                key_secret: process.env.LIVE_RAZORPAY_KEYSECRET // Replace with your key_secret
            });
            const orderData = {
                amount: parseFloat(amount), // Amount in paise, so this is Rs. 500
                currency: currency,
                receipt: (receipt && receipt.trim() != '') ? receipt : 'receipt#1'
            };
            razorpay.orders.create(orderData, (err, order) => {
                if (err) {
                    return responseManager.onError(err, res);
                } else {
                    return responseManager.onSuccess('Order create successfully...', order, res);
                }
            });
        } else {
            return responseManager.badrequest({ message: 'Invalid currency...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid amount...!' }, res);
    }
}