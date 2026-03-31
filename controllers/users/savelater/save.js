const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const wishlistModel = require('../../../models/wishlists.model');
const variantModel = require('../../../models/variants.model');
const savelaterModel = require('../../../models/savelater.model');
const cartModel = require('../../../models/carts.model');
exports.saveforlater = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { variantid , quantity} = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (variantid && variantid.trim() != '' && variantid != null && mongoose.Types.ObjectId.isValid(variantid)) {
                if(quantity && !(isNaN(quantity)) && Number.isInteger(quantity)){
                    let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                    if (variantData && variantData != null && variantData.status === true) {
                        let savelaterData = await primary.model(constants.MODELS.saveforlaters, savelaterModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                        if (savelaterData && savelaterData != null) {
                            if (savelaterData.variants.length > 0) {
                                let exist = savelaterData.variants.some((obj) => obj.variantId.toString() === variantid.toString());
                                if (exist) {
                                    let updateData = savelaterData.variants.filter((obj) => obj.variantId.toString() != variantid.toString());
                                    savelaterData.variants = updateData;
                                    let updatesavelater = await primary.model(constants.MODELS.saveforlaters, savelaterModel).findByIdAndUpdate(savelaterData._id, savelaterData);
                                    return responseManager.onSuccess('Product remove from save for later...', 1, res);
                                } else {
                                    let updateobj = {
                                        variantId: new mongoose.Types.ObjectId(variantid),
                                        quantity : quantity
                                    };
                                    savelaterData.variants.push(updateobj);
                                    let update = await primary.model(constants.MODELS.saveforlaters, savelaterModel).findByIdAndUpdate(savelaterData._id, savelaterData);
                                    let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                                    let updatedProduct = cartData.cartItem.filter((item) => item.variantId.toString() != variantid.toString());
                                    await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, { cartItem: updatedProduct });
                                    return responseManager.onSuccess('Product added in save for later...', 1, res);
                                }
                            } else {
                                let obj = {
                                    variantId: new mongoose.Types.ObjectId(variantid),
                                    quantity : quantity
                                };
                                savelaterData.variants.push(obj);
                                await primary.model(constants.MODELS.saveforlaters, savelaterModel).findByIdAndUpdate(savelaterData._id, savelaterData);
                                let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                                let updatedProduct = cartData.cartItem.filter((item) => item.variantId.toString() != variantid.toString());
                                await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, { cartItem: updatedProduct });
                                return responseManager.onSuccess('Product added in save for later...', 1, res);
                            }
                        } else {
                            let obj = {
                                variants: [
                                    { variantId: new mongoose.Types.ObjectId(variantid), quantity : quantity }
                                ],
                                createBy: new mongoose.Types.ObjectId(userData._id)
                            };
                            let newsaveforlater = await primary.model(constants.MODELS.saveforlaters, savelaterModel).create(obj);
                            let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                            let updatedProduct = cartData.cartItem.filter((item) => item.variantId.toString() != variantid.toString());
                            await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, { cartItem: updatedProduct });
                            return responseManager.onSuccess('Product added in save for later...', newsaveforlater, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid variant...' }, res);
                    }
                }else{
                    return responseManager.badrequest({message : 'Invalid quantity for save for later...!'}, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid variant...' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}