const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const cartModel = require('../../../models/carts.model');
const sizeModel = require('../../../models/sizes.model');
exports.editcart = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { _id, sizeid, quantity } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (_id && _id.trim() != '' && mongoose.Types.ObjectId.isValid(_id) && sizeid && mongoose.Types.ObjectId.isValid(sizeid)) {
                let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                if (cartData && cartData != null && cartData.cartItem.length > 0) {
                    if (quantity && !(isNaN(quantity)) && Number.isInteger(quantity) && quantity > 0) {
                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(_id).select('productId').lean();
                        let updatedvariantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ sizeId: new mongoose.Types.ObjectId(sizeid), productId: new mongoose.Types.ObjectId(variantData.productId), status: true }).populate({ path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: 'size_name' }).select('_id stock inr_gross_amount usd_gross_amount').lean();
                        if (quantity <= updatedvariantData.stock) {
                            let checkExist = await primary.model(constants.MODELS.cart, cartModel).findOne({ cartItem: { $elemMatch: { variantId: new mongoose.Types.ObjectId(updatedvariantData._id) } }, createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                            if (checkExist && checkExist != null) {
                                if (_id.toString() != updatedvariantData._id.toString()) {
                                    let update = cartData.cartItem.filter((item) => item.variantId.toString() != _id.toString());
                                    await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, { cartItem: update });
                                    return responseManager.onSuccess('Cart product updated successfully...', 1, res);
                                } else {
                                    let index = cartData.cartItem.findIndex((obj) => obj.variantId.toString() === _id.toString());
                                    let obj = {
                                        variantId: new mongoose.Types.ObjectId(updatedvariantData._id),
                                        quantity: parseInt(quantity),
                                        timestamp : Date.now()
                                    };
                                    cartData.cartItem.splice(index, 1, obj);
                                    if (userData.base_currency === 'INR') {
                                        let data = {
                                            size_name: updatedvariantData.sizeId.size_name,
                                            quantity: quantity,
                                            inr_gross_amount: updatedvariantData.inr_gross_amount
                                            // inr_gross_amount: parseFloat(parseFloat(updatedvariantData.inr_gross_amount * quantity).toFixed(2))
                                        };
                                        await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, cartData);
                                        return responseManager.onSuccess('Cart product updated successfully...', data, res);
                                    } else {
                                        let data = {
                                            size_name: updatedvariantData.sizeId.size_name,
                                            quantity: quantity,
                                            usd_gross_amount: updatedvariantData.usd_gross_amount
                                            // usd_gross_amount: parseFloat(parseFloat(updatedvariantData.usd_gross_amount * quantity).toFixed(2))
                                        };
                                        await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, cartData);
                                        return responseManager.onSuccess('Cart product updated successfully...', data, res);         
                                    }
                                }
                            } else {
                                let index = cartData.cartItem.findIndex((obj) => obj.variantId.toString() === _id.toString());
                                let obj = {
                                    variantId: new mongoose.Types.ObjectId(updatedvariantData._id),
                                    quantity: parseInt(quantity),
                                    timestamp : Date.now(),
                                    emailsent : 0
                                };
                                cartData.cartItem.splice(index, 1, obj);
                                if (userData.base_currency === 'INR') {
                                    let data = {
                                        size_name: updatedvariantData.sizeId.size_name,
                                        quantity: quantity,
                                        inr_gross_amount: updatedvariantData.inr_gross_amount
                                        // inr_gross_amount: parseFloat(parseFloat(updatedvariantData.inr_gross_amount * quantity).toFixed(2))
                                    };
                                    await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, cartData);
                                    return responseManager.onSuccess('Cart product updated successfully...', data, res);
                                } else {
                                    let data = {
                                        size_name: updatedvariantData.sizeId.size_name,
                                        quantity: quantity,
                                        usd_gross_amount: updatedvariantData.usd_gross_amount
                                        // usd_gross_amount: parseFloat(parseFloat(updatedvariantData.usd_gross_amount * quantity).toFixed(2))
                                    };
                                    await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, cartData);
                                    return responseManager.onSuccess('Cart product updated successfully...', data, res);
                                }
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Product quantity is out of stock...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid quantity to update product...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Your cart is empty...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid detalis to update cart product...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}