const express = require("express");
const natural = require("natural")
const bodyParser = require("body-parser");
const pdf = require("html-pdf");
const ejs = require("ejs");
const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/form.html");
});

function calculateScore(data) {
  let score = 0;
  const tokenizer = new natural.WordTokenizer();

  const skillsTokens = tokenizer.tokenize((data.skills || "").toLowerCase());
  const projectTokens = tokenizer.tokenize((data.projects || "").toLowerCase());
  const expTokens = tokenizer.tokenize((data.experience || "").toLowerCase());

  if (skillsTokens.length >= 6) score += 25;
  if (projectTokens.length >= 10) score += 30;
  if (expTokens.length >= 8) score += 25;
  if ((data.education || "").length > 20) score += 20;

  return score;
}

app.post("/preview", (req, res) => {
  const data = req.body;

  // 🔥 AI summary generated using company name

  // 🔥 ATS score using NLP
  const score = calculateScore(data);


  res.render("preview", { data, score });
});

app.post("/generate", (req, res) => {
  const data = req.body;

  ejs.renderFile(
    __dirname + "/views/resume-template.ejs",
    { data },
    (err, html) => {
      if (err) return res.send("Template Error");

      pdf.create(html, { format: "A4" }).toFile("resume.pdf", (err, result) => {
        if (err) return res.send("PDF Error");
        res.download(result.filename);
      });
    }
  );
});

app.listen(3000, () =>
  console.log("Server running → http://localhost:3000")
);