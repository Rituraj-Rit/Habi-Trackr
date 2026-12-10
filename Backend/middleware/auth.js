const { clerkClient, getAuth } = require("@clerk/express");
const User = require("../models/User");
const crypto = require("crypto");

const makeUsername = async (clerkUser, email) => {
  const candidate = String(
    clerkUser.username ||
    clerkUser.unsafeMetadata?.username ||
    email.split("@")[0]
  ).toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24) || "member";

  let username = candidate;
  while (await User.exists({ username })) {
    username = `${candidate.slice(0, 17)}_${crypto.randomBytes(3).toString("hex")}`;
  }
  return username;
};

const syncUser = async (clerkUser, email) => {
  let user = await User.findOne({ clerkId: clerkUser.id });
  if (user) return user;

  user = await User.findOne({ email: email.toLowerCase() });
  if (user) {
    if (user.clerkId && user.clerkId !== clerkUser.id) {
      const error = new Error("This email is already linked to a different Clerk account");
      error.statusCode = 409;
      throw error;
    }
    user.clerkId = clerkUser.id;
    await user.save();
    await User.updateOne(
      { _id: user._id },
      { $unset: { password: "", resetPasswordToken: "", resetPasswordExpires: "" } }
    );
    return user;
  }

  const fullName = String(clerkUser.unsafeMetadata?.fullName || clerkUser.fullName || email.split("@")[0]).trim();
  const username = await makeUsername(clerkUser, email);
  try {
    return await User.create({
      clerkId: clerkUser.id,
      fullName,
      username,
      email: email.toLowerCase(),
      avatar: clerkUser.imageUrl || ""
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
    user = await User.findOne({ clerkId: clerkUser.id });
    if (user) return user;
    throw error;
  }
};

const protect = async (req, res, next) => {
  try {
    const { isAuthenticated, userId } = getAuth(req);
    if (!isAuthenticated || !userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const clerkUser = await clerkClient.users.getUser(userId);
    const primaryEmail = clerkUser.primaryEmailAddress;
    if (!primaryEmail || primaryEmail.verification?.status !== "verified") {
      return res.status(403).json({ message: "Verify your email address to continue" });
    }

    req.user = await syncUser(clerkUser, primaryEmail.emailAddress);
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = protect;
