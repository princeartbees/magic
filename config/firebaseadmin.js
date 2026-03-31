const admin = require('firebase-admin');
const serverAccount = require('../magics-hair-care-7df86-firebase-adminsdk-m7t43-1abac6cd5f.json');

admin.initializeApp({
    credential: admin.credential.cert(serverAccount)
});

const db = admin.firestore();

async function sendNotification(token, payload) {
    admin.messaging().send(payload).then( response => {
        console.log('Sucessfully sent to ' + token);
    }).catch(err => console.log(err));
};
// async function sendNotification(token, payload) {
//     admin.messaging().sendToDevice(token, payload).then( response => {
//         response.results.forEach((result, index) => {
//             const error = result.error;
//             if (error) {
//                 console.error('Failure sending notification to', token, error);
//             } else{
//                 console.log('Sucessfully sent to '+ token);
//             }
//         });
//     }).catch(err => console.log(err));
// };

module.exports = { admin , sendNotification };