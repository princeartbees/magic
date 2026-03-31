// let mongoConnection = require('../../../utilities/connection');
// let constants = require('../../../utilities/constants');
// let helper = require('../../../utilities/helper');
// let responseManager = require('../../../utilities/responseManager');
// let userModel = require('../../../models/users.model');
// let otpModel = require('../../../models/otps.model');
// let nodemailer = require('nodemailer');
// function generateOTP() {
//     let digits = '0123456789';
//     let OTP = '';
//     for (let i = 0; i < 4; i++) {
//         OTP += digits[Math.floor(Math.random() * 10)];
//     }
//     return OTP;
// }
// exports.forgotPassword = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let {email} = req.body;
//     if(email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)){
//         let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//         let userData = await primary.model(constants.MODELS.users, userModel).findOne({email : email}).lean();
//         if(userData && userData != null){
//             let otpExist = await primary.model(constants.MODELS.verificationotps, otpModel).findOne({email : email}).lean();
//             let otp = generateOTP();
//             let mailTransporter =  nodemailer.createTransport({
//                 service: 'gmail',
//                 auth: {
//                     user: process.env.EMAIL,
//                     pass:process.env.PASSWORD
//                 }
//             });
//             let mailDetails = {
//                 from: process.env.EMAIL,
//                 to: email,
//                 subject:'Password Reset OTP',
//                 text: `Your OTP for password reset is: ${otp}`
//             };
//             mailTransporter.sendMail(mailDetails, function (error, data) {
//                 if (error) {
//                     return responseManager.onError(error , res);
//                 } else {
//                     (async () => {
//                         let expirationTime = parseInt(Date.now() + 2 * 60 * 1000); 
//                         let obj = {
//                             email : email,
//                             otp : otp,
//                             expires : expirationTime
//                         };
//                         if(otpExist && otpExist != null){
//                         let update = await primary.model(constants.MODELS.verificationotps, otpModel).findByIdAndUpdate(otpExist._id,obj);
//                         }else{
//                             let saveOtp = await primary.model(constants.MODELS.verificationotps, otpModel).create(obj);
//                         }
//                         return responseManager.onSuccess('Otp send successfully...',1, res);
//                     })().catch((error) => {
//                         return responseManager.onError(error , res);
//                     });
//                 }
//             });
//         }else{
//             return responseManager.badrequest({message : 'User not exist...!'}, res);
//         }
//     }else{
//         return responseManager.badrequest({message : 'Invalid email to forgot password...!'}, res);
//     }
// }
// exports.verificationotp = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let {email, code} = req.body;
//     if(email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)){
//         if(code && code.trim() != '' && code.length === 4){
//             let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//             let otpData = await primary.model(constants.MODELS.verificationotps, otpModel).findOne({email : email}).lean();
//             let currentTimestamp = Date.now();
//             if(otpData && otpData != null && otpData.expires >= currentTimestamp){
//                 let sendedOtp = otpData.otp.toString();
//                 if(code === sendedOtp){
//                     let success = await primary.model(constants.MODELS.users, userModel).findOneAndUpdate({email : email},{$set :{isVerified : true}});
//                     return responseManager.onSuccess('Verification successfully...',1, res);
//                 }else{
//                     return responseManager.badrequest({message : 'Invalid otp to forgot password'}, res);
//                 }
//             }else{
//                 return responseManager.badrequest({message : 'Invalid otp to forgot password'}, res);
//             }
//         }else{
//             return responseManager.badrequest({message : 'Invalid otp to forgot password'}, res);
//         }
//     }else{
//         return responseManager.badrequest({message : 'Invalid email to forgot password'}, res);
//     }
// }
// exports.resetPassword = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     let {email, password, cpassword} = req.body;
//     if(email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)){
//         if(password && password.trim() != ''){
//             if(cpassword && cpassword.trim() != ''){
//                 if(password === cpassword){
//                     let primary = mongoConnection.useDb(constants.DEFAULT_DB);
//                     let userData = await primary.model(constants.MODELS.users, userModel).findOne({email : email}).lean();
//                     if(userData && userData != null && userData.isVerified && userData.isVerified == true){
//                         password = await helper.PasswordEncryptor(password);
//                         let obj = {
//                             password : password,
//                             $unset : {
//                                 isVerified : true
//                             }
//                         };
//                         let updatePassword = await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj).lean();
//                         return responseManager.onSuccess('Password change successfully...',1,res);
//                     }else{
//                         return responseManager.badrequest({message : 'Invalid verification to resetpassword'}, res);
//                     }
//                 }else{
//                     return responseManager.badrequest({message : 'Invalid password to reset password'}, res);
//                 }
//             }else{
//                 return responseManager.badrequest({message : 'Invalid password to reset password'}, res);
//             }
//         }else{
//             return responseManager.badrequest({message : 'Invalid password to reset password'}, res);
//         }
//     }else{
//         return responseManager.badrequest({message : 'Invalid email to reset password'}, res);
//     }
// }