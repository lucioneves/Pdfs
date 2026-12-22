const express = require("express");
const path = require("path");

const app = express();
const port = Number(process.env.PORT) || 4173;
const publicDirectory = path.join(__dirname, "public");
const pdfLibDirectory = path.join(__dirname, "node_modules", "pdf-lib", "dist");

app.disable("x-powered-by");
app.use((request, response, next) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
  );
  next();
});

app.use("/vendor", express.static(pdfLibDirectory, { index: false }));
app.use(express.static(publicDirectory));

app.listen(port, "0.0.0.0", () => {
  console.log(`Unificador de PDFs disponível na porta ${port}.`);
  console.log("Na mesma rede, acesse http://<IP-do-computador-servidor>:" + port);
});
