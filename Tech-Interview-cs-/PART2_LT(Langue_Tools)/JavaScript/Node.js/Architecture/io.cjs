const { readFile } = require("node:fs");

readFile(__filename, "utf-8", (err, source) => {
  if (err) {
    console.error(err.message);
    process.exitCode = 1;
    return;
  }
  console.log("읽기 완료", source.length > 0);
  setTimeout(() => console.log("timer in I/O"), 0);
  setImmediate(() => console.log("immediate in I/O"));
});
console.log("다음 작업");
