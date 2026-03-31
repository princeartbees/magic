let mongoose = require('mongoose');
let mongoosePaginate = require('mongoose-paginate-v2');
let schema = new mongoose.Schema({
    userid : {
        type: mongoose.Types.ObjectId,
        require: true
    },
    fullname : {
        type : String,
        require : true
    },
    age : {
        type : Number,
        require : true
    },
    gender : {
        type : String,
        require : true
    },
    which_stage : {
        type : String,
        enum : ['', 'stage01', 'stage02', 'stage03', 'stage04', 'stage05', 'stage06'],
        default : ''
    },
    hair_type : {
        type : String,
        enum : ['', 'straight', 'wavy', 'curly', 'coily'],
        default : ''
    },
    hair_loss_from : {
        type : String,
        enum : ['', 'front only', 'at the top of the head only', 'both front and top of the head'],
        default : ''
    },
    goal : {
        type : String,
        enum : ['', 'control hairfall', 'regrow hair', 'improve hair quality'],
        default : ''
    },
    genetics : {
        type : String,
        enum : ['', 'none', 'mother or anyone from mothers side of the family', 'father or anyone from fathers side of the family', 'both'],
        default : ''
    },
    type_of_hair_fall : {
        type : String,
        enum : ['', 'yes, extreme hair fall', 'mild hair fall', 'no hair fall'],
        default : ''
    },
    symptoms_last_year : [],
    hair_condition : {
        type : String,
        enum : ['', 'no widening', 'less volume on the sides', 'starting to see widening', 'medium widening', 'advanced widening', 'coin size patches'],
        default : ''
    },
    hair_quality : {
        type : String,
        enum : ['', 'good hair quality', 'damaged hair'],
        default : ''
    },
    hair_texture : {
        type : String,
        enum : ['', 'thin', 'medium', 'thick'],
        default : ''
    },
    dandruff : {
        type : String,
        enum : ['', 'no', 'yes, mild that comes and goes', 'yes, heavy dandruff that sticks to the scalp', 'i have psoriasis', 'i have seborrheic dermatitis'],
        default : ''
    },
    supplements_or_vitamins : { 
        type : String,
        enum : ['', 'no', 'yes', 'not sure'],
        default : ''
    },
    health_issues_male : {
        type : String,
        enum : ['', 'none', 'low blood pressure', 'high blood pressure', 'throid', 'cholesterol'],
        default : ''
    },
    health_issues_female : [],
    start_feeling_oily : {
        type : String,
        enum : ['', 'within 24 hours', '2-3 days', 'more than 4 days'],
        default : ''
    },
    life_stage : {
        type : String,
        enum : ['', 'none', 'planning to get pregnant', 'pregnancy', 'post pregnancy (baby is less than 2 years old)', 'menopause'],
        default : ''
    },
    sleep : {
        type : String,
        enum : ['', 'peacefully for 6-8 hours', 'disturbed sleep, i wake up atleast once a night', 'have difficulty falling a sleep'],
        default : ''
    },
    mediacl_condition : [],
    scalpie : {
        type : String,
        default : ''
    }
},{timestamps : true, strict : false, autoIndex : true});
schema.plugin(mongoosePaginate);
module.exports = schema;