const router = require("express").Router();
const protect = require("../middleware/auth");
const controller = require("../controllers/leaderboardController");
router.get("/global", controller.globalLeaderboard);
router.use(protect);
router.get("/friends", controller.friendsLeaderboard);
module.exports = router;
