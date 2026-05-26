const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const { initDb, run, get, all } = require("./db");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Simple auth endpoints (no JWT) for demo use.
app.post("/api/register", async (req, res) => {
  try {
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password) {
      res.status(400).json({ error: "All fields are required." });
      return;
    }

    const existing = await get("SELECT user_id FROM users WHERE email = ?", [
      email,
    ]);
    if (existing) {
      res.status(409).json({ error: "Email already registered." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await run(
      "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
      [full_name, email, passwordHash]
    );

    res.status(201).json({
      user_id: result.lastID,
      full_name,
      email,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }

    const user = await get(
      "SELECT user_id, full_name, email, password_hash FROM users WHERE email = ?",
      [email]
    );
    if (!user) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }

    res.json({
      user_id: user.user_id,
      full_name: user.full_name,
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/api/profile/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const profile = await get(
      "SELECT profile_id, education, experience, interests FROM profiles WHERE user_id = ?",
      [userId]
    );

    res.json(
      profile || {
        education: "",
        experience: "",
        interests: "",
      }
    );
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

app.put("/api/profile/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { education, experience, interests } = req.body;

    const existing = await get(
      "SELECT profile_id FROM profiles WHERE user_id = ?",
      [userId]
    );

    if (existing) {
      await run(
        "UPDATE profiles SET education = ?, experience = ?, interests = ? WHERE user_id = ?",
        [education, experience, interests, userId]
      );
    } else {
      await run(
        "INSERT INTO profiles (user_id, education, experience, interests) VALUES (?, ?, ?, ?)",
        [userId, education, experience, interests]
      );
    }

    res.json({ status: "saved" });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

// Fetch a random set of questions (8-12) for each test.
app.get("/api/questions/random", async (req, res) => {
  try {
    const rawCount = parseInt(req.query.count || "10", 10);
    const count = Number.isNaN(rawCount)
      ? 10
      : Math.max(8, Math.min(12, rawCount));

    const questions = await all(
      "SELECT question_id, question_text FROM questions ORDER BY RANDOM() LIMIT ?",
      [count]
    );

    const enriched = [];
    for (const question of questions) {
      const options = await all(
        "SELECT option_id, option_text FROM options WHERE question_id = ?",
        [question.question_id]
      );
      enriched.push({
        question_id: question.question_id,
        question_text: question.question_text,
        options,
      });
    }

    res.json({ count: enriched.length, questions: enriched });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

// Insert a test attempt and calculate a recommendation.
app.post("/api/attempts", async (req, res) => {
  try {
    const { user_id, answers } = req.body;
    if (!user_id || !Array.isArray(answers) || answers.length === 0) {
      res.status(400).json({ error: "Answers are required." });
      return;
    }

    const attemptResult = await run(
      "INSERT INTO attempts (user_id) VALUES (?)",
      [user_id]
    );
    const attemptId = attemptResult.lastID;

    for (const answer of answers) {
      await run(
        "INSERT INTO attempt_answers (attempt_id, question_id, option_id) VALUES (?, ?, ?)",
        [attemptId, answer.question_id, answer.option_id]
      );
    }

    const optionIds = answers.map((item) => item.option_id);
    const placeholders = optionIds.map(() => "?").join(", ");
    // Score each career field by counting selected options.
    const scoreRows = await all(
      `SELECT field_id, SUM(weight) as score FROM options WHERE option_id IN (${placeholders}) GROUP BY field_id ORDER BY score DESC`,
      optionIds
    );

    if (scoreRows.length === 0) {
      res.status(400).json({ error: "Could not score answers." });
      return;
    }

    const totalScore = scoreRows.reduce((sum, row) => sum + row.score, 0);
    const top = scoreRows[0];
    const confidence = totalScore ? top.score / totalScore : 0.0;

    const recommendationResult = await run(
      "INSERT INTO recommendations (user_id, attempt_id, predicted_field_id, confidence) VALUES (?, ?, ?, ?)",
      [user_id, attemptId, top.field_id, confidence]
    );

    const field = await get(
      "SELECT field_name, description FROM career_fields WHERE field_id = ?",
      [top.field_id]
    );

    res.status(201).json({
      recommendation_id: recommendationResult.lastID,
      attempt_id: attemptId,
      field_id: top.field_id,
      field_name: field.field_name,
      description: field.description,
      confidence,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/api/recommendation/latest/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const row = await get(
      `SELECT r.recommendation_id, r.created_at, r.confidence, f.field_id, f.field_name, f.description
       FROM recommendations r
       JOIN career_fields f ON r.predicted_field_id = f.field_id
       WHERE r.user_id = ?
       ORDER BY r.recommendation_id DESC
       LIMIT 1`,
      [userId]
    );

    res.json(row || null);
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

app.get("/api/recommendation/history/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const rows = await all(
      `SELECT r.recommendation_id, r.created_at, r.confidence, f.field_name
       FROM recommendations r
       JOIN career_fields f ON r.predicted_field_id = f.field_id
       WHERE r.user_id = ?
       ORDER BY r.recommendation_id DESC`,
      [userId]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
});

const start = async () => {
  await initDb();

  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
};

start();
