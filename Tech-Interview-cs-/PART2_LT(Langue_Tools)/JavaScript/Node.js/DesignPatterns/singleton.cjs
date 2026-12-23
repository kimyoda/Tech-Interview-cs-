// singleton.cjs
const first = require("./db.cjs");
const second = require("./db.cjs");
console.log("같은 객체:", first === second);
