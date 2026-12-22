const fs = require("node:fs");
const path = require("node:path");

const source = path.join(__dirname, "..", "node_modules", "pdf-lib", "dist", "pdf-lib.min.js");
const vendorDirectory = path.join(__dirname, "..", "public", "vendor");
const destination = path.join(vendorDirectory, "pdf-lib.min.js");

if (!fs.existsSync(source)) {
  throw new Error("pdf-lib não encontrado. Execute npm install antes do build.");
}

fs.mkdirSync(vendorDirectory, { recursive: true });
fs.copyFileSync(source, destination);
console.log("Biblioteca PDF preparada em public/vendor.");
