const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: "This record already exists" });
  res.status(err.statusCode || 500).json({ message: err.message || "Server error" });
};

module.exports = errorHandler;
