const express = require('express')
const router = express.Router();

router.get("/", (req, res) => {
    res.send('Product route is working! YaY!');
});

module.exports = router;