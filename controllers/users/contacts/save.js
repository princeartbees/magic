const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const contactModel = require('../../../models/contacts.model');
exports.save = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    const { name, country_code, mobile, country_wise_contact, email, subject, message } = req.body;
    if (name && name.trim() != '' && name != null) {
        if (email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
            if (country_code && country_code != null && country_code != undefined && country_code.trim() != '') {
                if (mobile && mobile != null && mobile != undefined && mobile.trim() != '' && mobile.length >= 7) {
                    if (subject && subject.trim() != '' && subject != undefined) {
                        if (message && message.trim() != '' && message != undefined) {
                            let obj = {
                                name: name,
                                email: email,
                                country_code: country_code,
                                mobile: mobile,
                                country_wise_contact: (country_wise_contact && country_wise_contact != null) ? country_wise_contact : {},
                                subject: subject,
                                message: message,
                                timestamp: Date.now()
                            };
                            let contactData = await primary.model(constants.MODELS.contacts, contactModel).create(obj);
                            return responseManager.onSuccess('Contact save successfully...', contactData, res);
                        } else {
                            return responseManager.badrequest({ message: 'Invalid message...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid subject...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid mobile number, Please provide valid mobile number and try again...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid country code, Please provide valid country code and try again...!' }, res);
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid email...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid name...!' }, res);
    }
}