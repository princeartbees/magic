const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const cartModel = require('../../../models/carts.model');
exports.removecart = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { variantid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
            if (cartData && cartData != null && cartData.cartItem.length > 0) {
                if (variantid && variantid.trim() != '' && mongoose.Types.ObjectId.isValid(variantid)) {
                    let updatedProduct = cartData.cartItem.filter((item) => item.variantId.toString() != variantid.toString());
                    await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, { cartItem: updatedProduct });
                    return responseManager.onSuccess('Product successfully removed from cart', 1, res);
                } else {
                    return responseManager.badrequest({ message: 'Invalid variantid to remove...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Your cart is empty...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}