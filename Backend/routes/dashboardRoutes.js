const router = require("express").Router();
const protect = require("../middleware/auth");
const controller = require("../controllers/dashboardController");
router.use(protect);
router.get("/stats", controller.stats);
router.get("/activity", controller.activity);
module.exports = router;
