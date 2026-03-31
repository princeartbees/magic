const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const helper = require('../../../utilities/helper');
const adminModel = require('../../../models/admins.model');
exports.login = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let {email, password} = req.body;
    if(email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)){
        if(password && password.trim() != ''){
            let primary = mongoConnection.useDb(constants.DEFAULT_DB);
            let adminData1 = await primary.model(constants.MODELS.admin, adminModel).findOne({email : "swz.uday@gmail.com"}).lean();
            let decryptPassword1 = await helper.PasswordDecryptor(adminData1.password);
            console.log(decryptPassword1);
            

            
            let adminData = await primary.model(constants.MODELS.admin, adminModel).findOne({email : email}).lean();
            if(adminData && adminData != null && adminData.status === true){
                let decryptPassword = await helper.PasswordDecryptor(adminData.password);
                if(password == decryptPassword){
                    let generateAccessToken = await helper.generateAccessToken({adminId : adminData._id.toString()});
                    let data = {
                        accessToken : generateAccessToken
                    };
                    return responseManager.onSuccess('Admin login successfully...',data, res);
                }else{
                    return responseManager.badrequest({message : 'Invalid password to login...!'}, res);
                }
            }else{
                return responseManager.badrequest({message : 'Invalid admin to login...!'}, res);
            }
        }else{
            return responseManager.badrequest({message : 'Invalid password to login...!'}, res);
        }
    }else{
        return responseManager.badrequest({message : 'Invalid email to login...!'}, res);
    }
}