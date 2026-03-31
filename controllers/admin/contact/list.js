const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const contactModel = require('../../../models/contacts.model');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            primary.model(constants.MODELS.contacts, contactModel).paginate({
                $or : [
                    {name: { '$regex': new RegExp(search, "i") }},
                    {email: { '$regex': new RegExp(search, "i") }},
                    {subject: { '$regex': new RegExp(search, "i") }},
                    {message: { '$regex': new RegExp(search, "i") }}
                ]
            }, {
                page,
                limit: parseInt(limit),
                sort : { timestamp : -1 },
                lean: true
            }).then((contactlist) => {
                return responseManager.onSuccess('Contacts list...', contactlist, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { search } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let contactlist = await primary.model(constants.MODELS.contacts, contactModel).find({
                name: { '$regex': new RegExp(search, "i") },
                email: { '$regex': new RegExp(search, "i") },
                subject: { '$regex': new RegExp(search, "i") },
                message: { '$regex': new RegExp(search, "i") }
            }).lean();
            return responseManager.onSuccess('Contacts list...', contactlist, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
