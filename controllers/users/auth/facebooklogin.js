const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const axios = require('axios');
exports.getredirecturl = async (req, res) => {
    console.log("process.env.APP_ID->",process.env.APP_ID);
    console.log("process.env.REDIRECT_URI->",process.env.REDIRECT_URI);
    const url = `https://www.facebook.com/v13.0/dialog/oauth?client_id=${process.env.APP_ID}&redirect_uri=${process.env.REDIRECT_URI}&scope=email`;
    return responseManager.onSuccess('Redirecturl...', url, res);
}
exports.getfacebookloginres = async (req, res) => {
    console.log("process.env.APP_ID->",process.env.APP_ID);
    console.log("process.env.REDIRECT_URI->",process.env.REDIRECT_URI);
    console.log("process.env.APP_SECRET->",process.env.APP_SECRET);
    const { code } = req.query;
    console.log("code->",code);
    const { data } = await axios.get(`https://graph.facebook.com/v13.0/oauth/access_token?client_id=${process.env.APP_ID}&client_secret=${process.env.APP_SECRET}&code=${code}&redirect_uri=${process.env.REDIRECT_URI}`);
    console.log("data->",data);
    const { access_token } = data;
    console.log("access_token->",access_token);
    const { data: profile } = await axios.get(`https://graph.facebook.com/v13.0/me?fields=name,email&access_token=${access_token}`);
    console.log("data->",data);
    console.log("profile->",profile);
    return responseManager.onSuccess('Facebook login response...', profile, res);
}