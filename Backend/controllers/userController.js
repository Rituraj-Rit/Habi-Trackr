const User = require("../models/User");
const userResponse = require("../utils/userResponse");
const { cloudinary, configureCloudinary } = require("../config/cloudinary");
const { Readable } = require("stream");

const cloudinaryErrorDetails = (error) => {
  const providerError = error?.error || error || {};
  let message = typeof providerError.message === "string"
    ? providerError.message
    : "Cloudinary returned an unspecified error";

  for (const key of ["CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"]) {
    const credential = process.env[key];
    if (credential) message = message.split(credential).join("[REDACTED]");
  }

  const rawStatus = providerError.http_code || providerError.statusCode || providerError.status;
  const parsedStatus = Number(rawStatus);
  const httpStatus = Number.isInteger(parsedStatus) && parsedStatus >= 100 && parsedStatus <= 599
    ? parsedStatus
    : null;
  const rawCode = providerError.code || providerError.error_code || providerError.error?.code;
  const errorCode = (typeof rawCode === "string" || typeof rawCode === "number") &&
    /^[A-Za-z0-9_.-]{1,80}$/.test(String(rawCode))
    ? String(rawCode)
    : null;

  return { message, httpStatus, errorCode };
};

exports.profile = (req, res) => res.json(userResponse(req.user));

exports.updateProfile = async (req, res) => {
  const allowed = ["fullName", "username", "bio", "timezone"];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });
  const user = await User.findByIdAndUpdate(req.user._id, updates, { returnDocument: "after", runValidators: true });
  res.json(userResponse(user));
};

exports.updateProfilePicture = async (req, res) => {
  configureCloudinary();
  const previousPublicId = req.user.profilePicturePublicId;
  const uploaded = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "habitrackr/profile-pictures", resource_type: "image" },
      (error, result) => {
        if (error) {
          const details = cloudinaryErrorDetails(error);
          console.error("Cloudinary profile picture upload failed", {
            message: details.message,
            httpStatus: details.httpStatus,
            errorCode: details.errorCode
          });
          const statusText = details.httpStatus ? ` (HTTP ${details.httpStatus})` : "";
          const uploadError = new Error(`Cloudinary upload failed${statusText}: ${details.message}`);
          uploadError.statusCode = 502;
          reject(uploadError);
        }
        else resolve(result);
      }
    );
    Readable.from(req.file.buffer).pipe(stream);
  });

  let user;
  try {
    user = await User.findByIdAndUpdate(
      req.user._id,
      {
        profilePicture: uploaded.secure_url,
        profilePicturePublicId: uploaded.public_id,
        avatar: uploaded.secure_url
      },
      { returnDocument: "after", runValidators: true }
    );
  } catch (error) {
    try {
      await cloudinary.uploader.destroy(uploaded.public_id, { resource_type: "image" });
    } catch (cleanupError) {
      console.error("Could not clean up an unlinked Cloudinary profile picture:", cleanupError);
    }
    throw error;
  }

  if (previousPublicId) {
    try {
      await cloudinary.uploader.destroy(previousPublicId, { resource_type: "image" });
    } catch (error) {
      console.error("Could not delete the previous Cloudinary profile picture:", error);
    }
  }

  res.json(userResponse(user));
};

exports.deleteProfilePicture = async (req, res) => {
  const publicId = req.user.profilePicturePublicId;
  if (publicId) configureCloudinary();
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { profilePicture: "", profilePicturePublicId: "", avatar: "" },
    { returnDocument: "after", runValidators: true }
  );
  if (publicId) {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (error) {
      console.error("Could not delete the removed Cloudinary profile picture:", error);
    }
  }
  res.json(userResponse(user));
};

exports.updatePrivacy = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { privacy: req.body },
    { returnDocument: "after", runValidators: true }
  );
  res.json(userResponse(user));
};
