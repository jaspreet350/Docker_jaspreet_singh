const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8000;
const BACKEND_URL = process.env.BACKEND_URL || "http://backend:9000";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.render("index", { message: null, error: null, formData: {} });
});

app.post("/submit", async (req, res) => {
  const formData = {
    name: (req.body.name || "").trim(),
    email: (req.body.email || "").trim(),
    message: (req.body.message || "").trim(),
  };

  try {
    const response = await fetch(`${BACKEND_URL}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.render("index", {
        message: null,
        error: data.error || `Backend returned status ${response.status}`,
        formData,
      });
    }

    return res.render("index", {
      message: data.message || "Data submitted successfully",
      error: null,
      formData: {},
    });
  } catch (err) {
    return res.render("index", {
      message: null,
      error: `Could not reach backend at ${BACKEND_URL}: ${err.message}`,
      formData,
    });
  }
});

app.get("/get-data", async (req, res) => {
  try {
    const response = await fetch(`${BACKEND_URL}/view`);
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(502).json({ error: `Backend unavailable: ${err.message}` });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Frontend listening on http://0.0.0.0:${PORT} -> ${BACKEND_URL}`);
});