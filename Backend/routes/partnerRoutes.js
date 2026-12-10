const router = require("express").Router();
const protect = require("../middleware/auth");
const controller = require("../controllers/socialController");

router.use(protect);
router.get("/", controller.getPartners);
router.get("/search", controller.searchUsers);
router.post("/request/:userId", controller.requestPartner);
router.put("/request/:requestId", controller.updateRequest);
router.delete("/:userId", controller.removePartner);
router.post("/:userId/encourage", controller.encourage);

module.exports = router;
