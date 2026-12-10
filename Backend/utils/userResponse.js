const userResponse = (user) => {
  const data = user.toObject();
  delete data.clerkId;
  delete data.password;
  delete data.resetPasswordToken;
  delete data.resetPasswordExpires;
  return data;
};

module.exports = userResponse;
