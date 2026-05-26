const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbFile = path.join(__dirname, "data", "career.db");
const db = new sqlite3.Database(dbFile);

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
        return;
      }
      resolve(this);
    });
  });

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(row);
    });
  });

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(rows);
    });
  });

// Fixed career fields for the demo.
const FIELDS = [
  {
    name: "Web Development",
    description: "Build websites, web apps, and full-stack products.",
  },
  {
    name: "Software Engineering",
    description: "Design, build, and maintain reliable software systems.",
  },
  {
    name: "AI Engineering",
    description: "Apply AI to solve real-world problems and build smart apps.",
  },
  {
    name: "Machine Learning",
    description: "Train models, experiment, and improve prediction quality.",
  },
  {
    name: "Data Analytics",
    description: "Analyze data, build dashboards, and find insights.",
  },
  {
    name: "Cybersecurity",
    description: "Protect systems, networks, and data from attacks.",
  },
  {
    name: "Cloud & DevOps",
    description: "Deploy, automate, and operate scalable infrastructure.",
  },
];

// Fixed question pool (24 questions). Each option maps to one field.
const QUESTIONS = [
  {
    text: "Which task sounds most exciting to you?",
    options: [
      { text: "Designing a slick website UI", field: "Web Development" },
      { text: "Building a reliable backend service", field: "Software Engineering" },
      { text: "Creating a smart chatbot", field: "AI Engineering" },
      { text: "Exploring data to find hidden trends", field: "Data Analytics" },
    ],
  },
  {
    text: "Pick a project you would love to try.",
    options: [
      { text: "Personal portfolio website", field: "Web Development" },
      { text: "Task manager app with login", field: "Software Engineering" },
      { text: "AI assistant for study help", field: "AI Engineering" },
      { text: "Sales dashboard for a store", field: "Data Analytics" },
    ],
  },
  {
    text: "What kind of problems do you enjoy solving?",
    options: [
      { text: "User experience and layout issues", field: "Web Development" },
      { text: "Complex logic and edge cases", field: "Software Engineering" },
      { text: "Pattern recognition and predictions", field: "Machine Learning" },
      { text: "Detecting threats and vulnerabilities", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which toolset interests you the most?",
    options: [
      { text: "HTML, CSS, React", field: "Web Development" },
      { text: "Java, C#, Node.js", field: "Software Engineering" },
      { text: "Python, TensorFlow", field: "Machine Learning" },
      { text: "Linux, Wireshark", field: "Cybersecurity" },
    ],
  },
  {
    text: "What would you rather optimize?",
    options: [
      { text: "Page load performance", field: "Web Development" },
      { text: "Algorithm efficiency", field: "Software Engineering" },
      { text: "Model accuracy", field: "Machine Learning" },
      { text: "System security", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which class sounds the most fun?",
    options: [
      { text: "Human-Computer Interaction", field: "Web Development" },
      { text: "Operating Systems", field: "Software Engineering" },
      { text: "Introduction to AI", field: "AI Engineering" },
      { text: "Probability & Statistics", field: "Data Analytics" },
    ],
  },
  {
    text: "Pick a favorite output.",
    options: [
      { text: "A responsive website", field: "Web Development" },
      { text: "A stable API", field: "Software Engineering" },
      { text: "An intelligent feature", field: "AI Engineering" },
      { text: "A clean data report", field: "Data Analytics" },
    ],
  },
  {
    text: "Which role feels most like you?",
    options: [
      { text: "Frontend developer", field: "Web Development" },
      { text: "Backend engineer", field: "Software Engineering" },
      { text: "AI product builder", field: "AI Engineering" },
      { text: "Data analyst", field: "Data Analytics" },
    ],
  },
  {
    text: "What type of tasks do you enjoy?",
    options: [
      { text: "Designing layouts", field: "Web Development" },
      { text: "Writing clean code", field: "Software Engineering" },
      { text: "Training models", field: "Machine Learning" },
      { text: "Securing systems", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which topic do you want to master?",
    options: [
      { text: "React components", field: "Web Development" },
      { text: "Software architecture", field: "Software Engineering" },
      { text: "Neural networks", field: "Machine Learning" },
      { text: "Threat modeling", field: "Cybersecurity" },
    ],
  },
  {
    text: "You have one hour to build a demo. What do you pick?",
    options: [
      { text: "Landing page for a startup", field: "Web Development" },
      { text: "REST API with database", field: "Software Engineering" },
      { text: "AI-based recommendation demo", field: "AI Engineering" },
      { text: "Log analysis report", field: "Data Analytics" },
    ],
  },
  {
    text: "Which data do you enjoy most?",
    options: [
      { text: "UI components and animations", field: "Web Development" },
      { text: "System logs", field: "Software Engineering" },
      { text: "Training datasets", field: "Machine Learning" },
      { text: "Security events", field: "Cybersecurity" },
    ],
  },
  {
    text: "What would you rather read?",
    options: [
      { text: "Design systems", field: "Web Development" },
      { text: "Clean code principles", field: "Software Engineering" },
      { text: "Research papers on AI", field: "AI Engineering" },
      { text: "Attack prevention guides", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which stack sounds coolest?",
    options: [
      { text: "React + Tailwind", field: "Web Development" },
      { text: "Node + SQL", field: "Software Engineering" },
      { text: "Python + ML", field: "Machine Learning" },
      { text: "Cloud security tools", field: "Cybersecurity" },
    ],
  },
  {
    text: "Pick a favorite responsibility.",
    options: [
      { text: "Pixel-perfect UI", field: "Web Development" },
      { text: "Reliable APIs", field: "Software Engineering" },
      { text: "Smarter features", field: "AI Engineering" },
      { text: "Protecting data", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which metric matters most to you?",
    options: [
      { text: "User engagement", field: "Web Development" },
      { text: "System uptime", field: "Software Engineering" },
      { text: "Prediction accuracy", field: "Machine Learning" },
      { text: "Risk reduction", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which area would you like to specialize in?",
    options: [
      { text: "Single-page apps", field: "Web Development" },
      { text: "Distributed systems", field: "Software Engineering" },
      { text: "Natural language processing", field: "AI Engineering" },
      { text: "Data visualization", field: "Data Analytics" },
    ],
  },
  {
    text: "What do you enjoy when learning?",
    options: [
      { text: "Building interactive UIs", field: "Web Development" },
      { text: "Designing system logic", field: "Software Engineering" },
      { text: "Model experimentation", field: "Machine Learning" },
      { text: "Analyzing datasets", field: "Data Analytics" },
    ],
  },
  {
    text: "Which real-world impact excites you?",
    options: [
      { text: "Better user experiences", field: "Web Development" },
      { text: "Scalable tech products", field: "Software Engineering" },
      { text: "Smarter automation", field: "AI Engineering" },
      { text: "Data-driven decisions", field: "Data Analytics" },
    ],
  },
  {
    text: "Which kind of task feels most natural?",
    options: [
      { text: "Designing UI flows", field: "Web Development" },
      { text: "Refactoring codebase", field: "Software Engineering" },
      { text: "Tuning a model", field: "Machine Learning" },
      { text: "Setting up alerts", field: "Cybersecurity" },
    ],
  },
  {
    text: "Pick a tool you want to learn next.",
    options: [
      { text: "Figma", field: "Web Development" },
      { text: "Docker", field: "Cloud & DevOps" },
      { text: "PyTorch", field: "Machine Learning" },
      { text: "Splunk", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which responsibility sounds interesting?",
    options: [
      { text: "Maintaining UI consistency", field: "Web Development" },
      { text: "Designing API contracts", field: "Software Engineering" },
      { text: "Improving models", field: "Machine Learning" },
      { text: "Incident response", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which best describes you?",
    options: [
      { text: "Creative and visual", field: "Web Development" },
      { text: "Structured and logical", field: "Software Engineering" },
      { text: "Curious about intelligence", field: "AI Engineering" },
      { text: "Cautious and detail-focused", field: "Cybersecurity" },
    ],
  },
  {
    text: "Which career story would you tell?",
    options: [
      { text: "I craft smooth user journeys", field: "Web Development" },
      { text: "I build robust systems", field: "Software Engineering" },
      { text: "I create smart assistants", field: "AI Engineering" },
      { text: "I protect digital assets", field: "Cybersecurity" },
    ],
  },
];

const initDb = async () => {
  await run("PRAGMA foreign_keys = ON;");

  await run(
    `CREATE TABLE IF NOT EXISTS users (
      user_id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  );

  await run(
    `CREATE TABLE IF NOT EXISTS profiles (
      profile_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE,
      education TEXT,
      experience TEXT,
      interests TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id)
    )`
  );

  await run(
    `CREATE TABLE IF NOT EXISTS career_fields (
      field_id INTEGER PRIMARY KEY AUTOINCREMENT,
      field_name TEXT NOT NULL,
      description TEXT
    )`
  );

  await run(
    `CREATE TABLE IF NOT EXISTS questions (
      question_id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_text TEXT NOT NULL,
      category TEXT
    )`
  );

  await run(
    `CREATE TABLE IF NOT EXISTS options (
      option_id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      option_text TEXT NOT NULL,
      field_id INTEGER NOT NULL,
      weight INTEGER DEFAULT 1,
      FOREIGN KEY (question_id) REFERENCES questions(question_id),
      FOREIGN KEY (field_id) REFERENCES career_fields(field_id)
    )`
  );

  await run(
    `CREATE TABLE IF NOT EXISTS attempts (
      attempt_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id)
    )`
  );

  await run(
    `CREATE TABLE IF NOT EXISTS attempt_answers (
      answer_id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      option_id INTEGER NOT NULL,
      FOREIGN KEY (attempt_id) REFERENCES attempts(attempt_id),
      FOREIGN KEY (question_id) REFERENCES questions(question_id),
      FOREIGN KEY (option_id) REFERENCES options(option_id)
    )`
  );

  await run(
    `CREATE TABLE IF NOT EXISTS recommendations (
      recommendation_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      attempt_id INTEGER NOT NULL,
      predicted_field_id INTEGER NOT NULL,
      confidence REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id),
      FOREIGN KEY (attempt_id) REFERENCES attempts(attempt_id),
      FOREIGN KEY (predicted_field_id) REFERENCES career_fields(field_id)
    )`
  );

  // Seed the database only once.
  const fieldCount = await get("SELECT COUNT(*) as count FROM career_fields");
  if (fieldCount && fieldCount.count > 0) {
    return;
  }

  for (const field of FIELDS) {
    await run(
      "INSERT INTO career_fields (field_name, description) VALUES (?, ?)",
      [field.name, field.description]
    );
  }

  const storedFields = await all(
    "SELECT field_id, field_name FROM career_fields"
  );
  const fieldMap = storedFields.reduce((acc, row) => {
    acc[row.field_name] = row.field_id;
    return acc;
  }, {});

  for (const item of QUESTIONS) {
    const questionResult = await run(
      "INSERT INTO questions (question_text, category) VALUES (?, ?)",
      [item.text, "general"]
    );
    const questionId = questionResult.lastID;

    for (const option of item.options) {
      await run(
        "INSERT INTO options (question_id, option_text, field_id, weight) VALUES (?, ?, ?, ?)",
        [questionId, option.text, fieldMap[option.field], 1]
      );
    }
  }
};

module.exports = {
  db,
  run,
  get,
  all,
  initDb,
};
