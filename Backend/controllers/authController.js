const userResponse = require("../utils/userResponse");

exports.me = (req, res) => {
  res.json({ user: userResponse(req.user) });
};
