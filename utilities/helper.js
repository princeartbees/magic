var CryptoJS = require('crypto-js');
var jwt = require('jsonwebtoken');
var geoip = require('geoip-country');
const { SuperfaceClient } = require('@superfaceai/one-sdk');
var responseManager = require('../utilities/responseManager');
exports.makeid = (length) => {
  var result = '';
  var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  var charactersLength = characters.length;
  for (var i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};
exports.getTwoUniqueNumbers = async (series) => {
  const firstIndex = Math.floor(Math.random() * series.length);
  const firstNumber = series[firstIndex];
  let secondNumber;
  do {
      const secondIndex = Math.floor(Math.random() * series.length);
      secondNumber = series[secondIndex];
  } while (secondNumber === firstNumber);
  return [firstNumber, secondNumber];
};
exports.generateotp = async (length) => {
  var result = '';
  var characters = '0123456789';
  var charactersLength = characters.length;
  for (var i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};
exports.PasswordEncryptor = async (password) => {
  try {
    let Layer1 = CryptoJS.AES.encrypt(password, process.env.PASSWORD_ENCRYPITION_SECRET).toString();
    let Layer2 = CryptoJS.DES.encrypt(Layer1, process.env.PASSWORD_ENCRYPITION_SECRET).toString();
    let Layer3 = CryptoJS.TripleDES.encrypt(Layer2, process.env.PASSWORD_ENCRYPITION_SECRET).toString();
    return Layer3;
  } catch (error) {
    throw error;
  }
}
exports.PasswordDecryptor = async (password) => {
    try {
        let Layer1 = CryptoJS.TripleDES.decrypt(password, process.env.PASSWORD_ENCRYPITION_SECRET);
        let text1 = Layer1.toString(CryptoJS.enc.Utf8);
        let Layer2 = CryptoJS.DES.decrypt(text1, process.env.PASSWORD_ENCRYPITION_SECRET);
        let text2 = Layer2.toString(CryptoJS.enc.Utf8);
        let Layer3 = CryptoJS.AES.decrypt(text2, process.env.PASSWORD_ENCRYPITION_SECRET);
        let text3 = Layer3.toString(CryptoJS.enc.Utf8);
        return text3;
    } catch (error) {
        throw error;
    }
}
exports.generateAccessToken = async (userData) => {
  return jwt.sign(userData, process.env.JWT_SECRET, {});
};
exports.authenticateToken = async (req, res, next) => {
  const bearerHeader = req.headers['authorization'];
  if (typeof bearerHeader !== 'undefined') {
      const bearer = bearerHeader.split(' ');
      const token = bearer[1];
      jwt.verify(token, process.env.JWT_SECRET, (err, auth) => {
          if (err) {
              return responseManager.unauthorisedRequest(res);
          } else {
              req.token = auth;
          }
      });
      next();
  } else {
      next();
      // return responseManager.unauthorisedRequest(res);
  }
};
exports.checkipcountry = async (req, res, next) => {
  const clientipAddress = req.headers["x-real-ip"];
  if(clientipAddress && clientipAddress != null && clientipAddress != undefined){
    const geo = geoip.lookup(clientipAddress);
    if(geo && geo.country && geo.country != '' && geo.country != null && geo.country != undefined){
      req.country = geo.country;
      next();
    }else{
      req.country = 'IN';
      next();
    }
  }else{
    req.country = 'IN';
    next();
  }
}; 

exports.getregion = async (ip) =>
 {
  const sdk = new SuperfaceClient();
  const profile = await sdk.getProfile("address/ip-geolocation@1.0.1");
  const result = await profile.getUseCase("IpGeolocation").perform(
    {
      ipAddress: ip
    },
    {
      provider: "ipdata",
      security: {
        apikey: {
          apikey: "9a511b6fc8334e1852cfbbd4ff3f1af3c42ed6abc75e96a1648b969a"
        }
      }
    }
  );
  try {
    const data = result.unwrap();
    return data;
  } catch (error) {
    console.error(error);
  }
}
exports.makeSKUID = (makeId , size) => {
  let SKUID = 'MHC' + makeId + size;
  return SKUID;
};
exports.bytesToMB = (bytes) => {
  return (bytes / (1024 * 1024)).toFixed(2);
};  
exports.generateOrderId = (orderid) => {
  let currentDate = new Date();
  let day = currentDate.getDate().toString();
  let month = (currentDate.getMonth() + 1).toString();
  let year = currentDate.getFullYear().toString();
  function rendomgenerate(length){
    var result = '';
    var characters = '0123456789';
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }
  let randomNumber = rendomgenerate(4);
  let orderId = 'MHC' + randomNumber.toString() + year + day + month + orderid.toString();
  return orderId;
}
exports.generateINVOId = (orderId) => {
  let invoiceNo = orderId.slice(0 , 3) + 'INV' + orderId.slice(2);
  return invoiceNo;
}
