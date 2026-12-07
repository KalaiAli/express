// Blocking (Synchronous)
// ----------------------

import fs from "node:fs";

const data = fs.readFileSync("file1.txt", "utf8");
console.log(data);

console.log("Finished file1.txt");

// Non - Blocking(Asynchronous);
// ----------------------------


fs.readFile("file2.txt", "utf8", (err, data) => {
  console.log(data);
});

console.log("Finished -file2.txt");