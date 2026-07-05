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
const token = jwt.sign({id:newUser._id},JWT_SECRET,{expiresIn:'1h'});
if(!token){
  return res.status(500).json({message: 'Error generating token'});
}
res.cookie("token", token, {
  httpOnly: true,
  maxAge: 60 * 60 * 1000 // 1 hour
});
return res.status(201).json({message: 'User created successfully',token,newUser});
}

async function getMe(req, res) {
  const user = await userModel.findById(req.user.id).select('+password');
  if (!user) {
    return res.status(404).json({message: 'User not found'});
  }
  return res.status(200).json({user});
}

module.exports = {register,getMe};