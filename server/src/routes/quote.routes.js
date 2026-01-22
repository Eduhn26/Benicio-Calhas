const router = require("express").Router();
const controller = require("../controllers/quote.controller");

router.post("/", controller.create);

module.exports = router;
