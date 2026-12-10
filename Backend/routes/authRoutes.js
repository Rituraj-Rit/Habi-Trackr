const router = require("express").Router();
const protect = require("../middleware/auth");
const controller = require("../controllers/authController");

router.get("/me", protect, controller.me);

module.exports = router;
