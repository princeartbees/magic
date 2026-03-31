const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
const cartModel = require('../../../models/carts.model');
const productModel = require('../../../models/products.model');
const savelaterModel = require('../../../models/savelater.model');
const async = require('async');
exports.cartSave = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { variantid, quantity } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (variantid && variantid.trim() != '' && variantid != null && mongoose.Types.ObjectId.isValid(variantid)) {
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                if (variantData && variantData != null && variantData.status === true) {
                    if (quantity && !(isNaN(quantity)) && Number.isInteger(quantity) && quantity > 0) {
                        if (quantity <= variantData.stock) {
                            let savelater = await primary.model(constants.MODELS.saveforlaters, savelaterModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                            let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                            if (cartData && cartData != null) {
                                let variantExist = cartData.cartItem.some((item) => item.variantId.toString() === variantid.toString());
                                if (variantExist) {
                                    return responseManager.badrequest({ message: 'Product already exist in cart...!' }, res);
                                }
                                let obj = {
                                    variantId: new mongoose.Types.ObjectId(variantid),
                                    quantity: quantity,
                                    timestamp : Date.now(),
                                    emailsent : 0
                                };
                                cartData.cartItem.push(obj);
                                cartData.updateAtTimestamp = Date.now();
                                await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, cartData);
                                if (savelater && savelater != null && savelater.variants.length > 0) {
                                    let update = savelater.variants.filter((obj) => obj.variantId.toString() != variantid.toString());
                                    await primary.model(constants.MODELS.saveforlaters, savelaterModel).findByIdAndUpdate(savelater._id, { variants: update });
                                }
                                return responseManager.onSuccess('Product added in cart successfully...', 1, res);
                            } else {
                                let obj = {
                                    cartItem: [
                                        {
                                            variantId: new mongoose.Types.ObjectId(variantid),
                                            quantity: quantity,
                                            timestamp : Date.now(),
                                            emailsent : 0
                                        }
                                    ],
                                    createBy: new mongoose.Types.ObjectId(userData._id),
                                    createAtTimestamp: Date.now()
                                };
                                let newCart = await primary.model(constants.MODELS.cart, cartModel).create(obj);
                                if (savelater && savelater != null && savelater.variants.length > 0) {
                                    let update = savelater.variants.filter((obj) => obj.variantId.toString() != variantid.toString());
                                    await primary.model(constants.MODELS.saveforlaters, savelaterModel).findByIdAndUpdate(savelater._id, { variants: update });
                                }
                                return responseManager.onSuccess('Product added in cart successfully...', 1, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Product quantity is out of stock...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid quantity for add to cart...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid variant for add to cart...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid variant for add to cart...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
exports.cartmultiSave = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { cartproducts } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (cartproducts && Array.isArray(cartproducts) && cartproducts.length > 0) {
                async.forEachSeries(cartproducts, (obj, next_obj) => {
                    (async () => {
                        if (obj._id && obj._id.trim() != '' && obj._id != null && mongoose.Types.ObjectId.isValid(obj._id)) {
                            let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(obj._id).lean();
                            if (variantData && variantData != null && variantData.status === true) {
                                if (obj.quantity && !(isNaN(obj.quantity)) && Number.isInteger(obj.quantity) && obj.quantity > 0) {
                                    if (obj.quantity <= variantData.stock) {
                                        let savelater = await primary.model(constants.MODELS.saveforlaters, savelaterModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                                        let cartData = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                                        if (cartData && cartData != null) {
                                            let variantExist = cartData.cartItem.some((item) => item.variantId.toString() === obj._id.toString());
                                            if (variantExist) {
                                                let index = cartData.cartItem.findIndex((p) => p.variantId.toString() === obj._id.toString());
                                                let newobj = {
                                                    variantId: new mongoose.Types.ObjectId(obj._id),
                                                    quantity: obj.quantity,
                                                    timestamp : Date.now(),
                                                    emailsent : 0
                                                };
                                                cartData.cartItem.splice(index, 1, newobj);
                                                await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, cartData);
                                                if (savelater && savelater != null && savelater.variants.length > 0) {
                                                    let exist = savelater.variants.some((v) => v.variantId.toString() == obj._id.toString());
                                                    if (exist) {
                                                        let update = savelater.variants.filter((v) => v.variantId.toString() != obj._id.toString());
                                                        await primary.model(constants.MODELS.saveforlaters, savelaterModel).findByIdAndUpdate(savelater._id, { variants: update });
                                                    }
                                                }
                                                next_obj();
                                            } else {
                                                let newobj = {
                                                    variantId: new mongoose.Types.ObjectId(obj._id),
                                                    quantity: obj.quantity,
                                                    timestamp : Date.now(),
                                                    emailsent : 0
                                                };
                                                cartData.cartItem.push(newobj);
                                                cartData.updateAtTimestamp = Date.now();
                                                await primary.model(constants.MODELS.cart, cartModel).findByIdAndUpdate(cartData._id, cartData);
                                                if (savelater && savelater != null && savelater.variants.length > 0) {
                                                    let exist = savelater.variants.some((v) => v.variantId.toString() == obj._id.toString());
                                                    if (exist) {
                                                        let update = savelater.variants.filter((v) => v.variantId.toString() != obj._id.toString());
                                                        await primary.model(constants.MODELS.saveforlaters, savelaterModel).findByIdAndUpdate(savelater._id, { variants: update });
                                                    }
                                                }
                                                next_obj();
                                            }
                                        } else {
                                            let newobj = {
                                                cartItem: [
                                                    {
                                                        variantId: new mongoose.Types.ObjectId(obj._id),
                                                        quantity: obj.quantity,
                                                        timestamp : Date.now(),
                                                        emailsent : 0
                                                    }
                                                ],
                                                createBy: new mongoose.Types.ObjectId(userData._id),
                                                createAtTimestamp: Date.now(),
                                                updateAtTimestamp : Date.now()
                                            };
                                            await primary.model(constants.MODELS.cart, cartModel).create(newobj);
                                            if (savelater && savelater != null && savelater.variants.length > 0) {
                                                let exist = savelater.variants.some((v) => v.variantId.toString() == obj._id.toString());
                                                if (exist) {
                                                    let update = savelater.variants.filter((v) => v.variantId.toString() != obj._id.toString());
                                                    await primary.model(constants.MODELS.saveforlaters, savelaterModel).findByIdAndUpdate(savelater._id, { variants: update });
                                                }
                                            }
                                            next_obj();
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Product quantity is out of stock...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Invalid quantity for add to cart...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid variant for add to cart...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid variant for add to cart...!' }, res);
                        }
                    })().catch((error) => {
                        return responseManager.onError(error, res);
                    });
                }, () => {
                    return responseManager.onSuccess('Product added in cart successfully...', 1, res);
                });
            } else {
                return responseManager.badrequest({ message: 'Invalid cart product...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}