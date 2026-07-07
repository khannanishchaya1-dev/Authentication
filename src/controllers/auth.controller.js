const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;
async function register(req,res){
const {username,email,password} = req.body;
if(!username || !email || !password){
  return res.status(400).json({message: 'All fields are required'});
}
const existingUser = await userModel.findOne({$or:[{username},{email}]});
if(existingUser){
  return res.status(409).json({message: 'Username or email already exists'});
}
const hashedPassword = await bcrypt.hash(password,10);
const newUser = await userModel.create({username,email,password:hashedPassword});

if(!newUser){
  return res.status(500).json({message: 'Error creating user'});
}
console.log('New user created:', newUser,JWT_SECRET);
const accessToken = jwt.sign({id:newUser._id},JWT_SECRET,{expiresIn:'15m'});
if(!accessToken){
  return res.status(500).json({message: 'Error generating token'});
}
const refreshToken = jwt.sign({id:newUser._id},JWT_SECRET,{expiresIn:'7d'});
if(!refreshToken){
  return res.status(500).json({message: 'Error generating refresh token'});
}
res.cookie('refreshToken' , refreshToken, {httpOnly:true,secure:process.env.NODE_ENV === 'production',maxAge:7*24*60*60*1000});

return res.status(201).json({message: 'User created successfully',accessToken,newUser});
}

async function getMe(req, res) {
  const user = await userModel.findById(req.user.id).select('+password');
  if (!user) {
    return res.status(404).json({message: 'User not found'});
  }
  return res.status(200).json({user});
}
async function refresh(req, res) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({message: 'Access denied. No refresh token provided.'});
}
const decoded = jwt.verify(refreshToken, JWT_SECRET);
const accessToken = jwt.sign({id:decoded.id},JWT_SECRET,{expiresIn:'15m'});
res.status(200).json({accessToken});
}


module.exports = {register,getMe,refresh};