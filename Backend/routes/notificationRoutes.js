const router = require("express").Router();
const protect = require("../middleware/auth");
const controller = require("../controllers/notificationController");
router.use(protect);
router.get("/", controller.getNotifications);
router.put("/:id/read", controller.readNotification);
router.put("/read-all", controller.readAll);
module.exports = router;
