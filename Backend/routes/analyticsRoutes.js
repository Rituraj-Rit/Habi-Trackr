const router = require("express").Router();
const protect = require("../middleware/auth");
const controller = require("../controllers/analyticsController");
router.use(protect);
router.get("/weekly", controller.weekly);
router.get("/monthly", controller.monthly);
router.get("/overview", controller.overview);
module.exports = router;
