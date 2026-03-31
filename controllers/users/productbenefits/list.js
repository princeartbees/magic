const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const productbenefitModel = require('../../../models/productbenefits.model');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, language } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let selectkey = 'en_title media mediatype islanding';
    if (language && language.trim() != '' && language === 'gujarati') {
        selectkey = 'gu_title media mediatype islanding';
    } else if (language && language.trim() != '' && language === 'hindi') {
        selectkey = 'hi_title media mediatype islanding';
    } else if (language && language.trim() != '' && language === 'marathi') {
        selectkey = 'mr_title media mediatype islanding';
    }
    primary.model(constants.MODELS.productbenefits, productbenefitModel).paginate({
        status: true
    }, {
        page,
        limit: parseInt(limit),
        select: selectkey,
        sort: { _id: -1 },
        lean: true
    }).then((productbenefitsData) => {
        return responseManager.onSuccess('Product benefits list...', productbenefitsData, res);
    }).catch((error) => {
        return responseManager.onError(error, res);
    });
};
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { language } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let selectkey = 'en_title media mediatype islanding';
    if (language && language.trim() != '' && language === 'gujarati') {
        selectkey = 'gu_title media mediatype islanding';
    } else if (language && language.trim() != '' && language === 'hindi') {
        selectkey = 'hi_title media mediatype islanding';
    } else if (language && language.trim() != '' && language === 'marathi') {
        selectkey = 'mr_title media mediatype islanding';
    }
    let productbenefitsData = await primary.model(constants.MODELS.productbenefits, productbenefitModel).find({ status: true }).select(selectkey).sort({ _id: -1 }).lean();
    return responseManager.onSuccess('Product benefits list...', productbenefitsData, res);
}
exports.productbenefitlanding = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { language } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let selectkey = 'en_title media mediatype islanding';
    if (language && language.trim() != '' && language === 'gujarati') {
        selectkey = 'gu_title media mediatype islanding';
    } else if (language && language.trim() != '' && language === 'hindi') {
        selectkey = 'hi_title media mediatype islanding';
    } else if (language && language.trim() != '' && language === 'marathi') {
        selectkey = 'mr_title media mediatype islanding';
    }
    let productbenefitsData = await primary.model(constants.MODELS.productbenefits, productbenefitModel).find({ status: true, islanding: true }).select(selectkey).sort({ _id: -1 }).lean();
    return responseManager.onSuccess('Product benefits list...', productbenefitsData, res);
}
