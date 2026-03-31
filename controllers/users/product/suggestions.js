const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const productModel = require('../../../models/products.model');
const userModel = require('../../../models/users.model');
exports.getsuggestion = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { from } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.userId)){
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if(userData && userData != null && userData.status === true){
            if(userData.base_currency === 'INR'){
                if (from && from === 'mobile') {
                    let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true }).select('en_product_name').lean();
                    return responseManager.onSuccess('Product list...', productData, res);
                } else if (from && from === 'web') {
                    let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true }).select('en_product_name').lean();
                    return responseManager.onSuccess('Product list...', productData, res);
                }else {
                    return responseManager.badrequest({message : 'Invalid request...!'}, res);
                }
            }else{
                if (from && from === 'mobile') {
                    let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, isinternationalView : true }).select('en_product_name').lean();
                    return responseManager.onSuccess('Product list...', productData, res);
                } else if (from && from === 'web') {
                    let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true, isinternationalView : true }).select('en_product_name').lean();
                    return responseManager.onSuccess('Product list...', productData, res);
                }else {
                    return responseManager.badrequest({message : 'Invalid request...!'}, res);
                }
            }
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        if (req.country && req.country == 'IN') {
            if (from && from === 'mobile') {
                let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true }).select('en_product_name').lean();
                return responseManager.onSuccess('Product list...', productData, res);
            } else if (from && from === 'web') {
                let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true }).select('en_product_name').lean();
                return responseManager.onSuccess('Product list...', productData, res);
            }else {
                return responseManager.badrequest({message : 'Invalid request...!'}, res);
            }
        }else{
            if (from && from === 'mobile') {
                let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true, ismobileview: true, isinternationalView : true }).select('en_product_name').lean();
                return responseManager.onSuccess('Product list...', productData, res);
            } else if (from && from === 'web') {
                let productData = await primary.model(constants.MODELS.product, productModel).find({ status: true, iswebview: true, isinternationalView : true }).select('en_product_name').lean();
                return responseManager.onSuccess('Product list...', productData, res);
            }else {
                return responseManager.badrequest({message : 'Invalid request...!'}, res);
            }
        }
    }
}