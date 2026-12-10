const multer = require("multer");

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxFileSize = 5 * 1024 * 1024;
const parseUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxFileSize, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      return callback(new Error("Profile pictures must be JPG, PNG, or WEBP images"));
    }
    callback(null, true);
  }
}).single("profilePicture");

const detectImageType = (buffer) => {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) return "image/webp";
  return null;
};

module.exports = (req, res, next) => {
  parseUpload(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        const message = error.code === "LIMIT_FILE_SIZE"
          ? "Profile pictures must be 5 MB or smaller"
          : "Upload one profile picture at a time";
        return res.status(status).json({ message });
      }
      if (typeof error.message === "string" && error.message.startsWith("Profile pictures must be")) {
        return res.status(400).json({ message: error.message });
      }
      return next(error);
    }
    if (!req.file) return res.status(400).json({ message: "Choose an image to upload" });
    if (detectImageType(req.file.buffer) !== req.file.mimetype) {
      return res.status(400).json({ message: "The uploaded file is not a valid JPG, PNG, or WEBP image" });
    }
    next();
  });
};
