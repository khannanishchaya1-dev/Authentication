const  mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  username:{
    type:String,
    unique:[true, 'Username already exists'],
    required:[true, 'Username is required']

  },
  email:{
    type:String,
    unique: [true, 'Email already exists'],
    required: [true, 'Email is required'],
    match: [/\S+@\S+\.\S+/, 'Email is invalid']
  },
  password:{
type:String,
required:[true, 'Password is required'],
select:false
  }
});

const userModel = mongoose.model('User', userSchema);

module.exports = userModel;