const router = require("express").Router();
const controller = require("../controllers/services.controller");

router.get("/", controller.list);

module.exports = router;
