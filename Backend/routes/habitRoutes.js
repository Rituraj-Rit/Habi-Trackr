const router = require("express").Router();
const protect = require("../middleware/auth");
const controller = require("../controllers/habitController");

router.use(protect);
router.post("/", controller.createHabit);
router.get("/", controller.getHabits);
router.get("/:id", controller.getHabit);
router.put("/:id", controller.updateHabit);
router.delete("/:id", controller.deleteHabit);
router.post("/:id/complete", controller.completeHabit);
router.delete("/:id/complete", controller.uncompleteHabit);
router.post("/:id/toggle", controller.toggleHabit);
router.get("/:id/history", controller.getHistory);

module.exports = router;
