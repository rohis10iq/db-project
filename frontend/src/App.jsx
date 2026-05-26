import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const EMPTY_PROFILE = { education: "", experience: "", interests: "" };

// Small API helper so the UI stays readable.
const apiRequest = async (path, options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data;
};

function App() {
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [recommendation, setRecommendation] = useState(null);
  const [history, setHistory] = useState([]);
  const [questionCount, setQuestionCount] = useState(10);
  const [status, setStatus] = useState({ auth: "", profile: "", test: "" });
  const [loading, setLoading] = useState({
    auth: false,
    profile: false,
    test: false,
  });

  // Keep the user session in localStorage so refreshes are easy during demos.
  useEffect(() => {
    const stored = localStorage.getItem("cc_user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  // Load profile + recommendation data whenever the user logs in.
  useEffect(() => {
    if (user) {
      localStorage.setItem("cc_user", JSON.stringify(user));
      loadProfile(user.user_id);
      loadRecommendations(user.user_id);
    } else {
      localStorage.removeItem("cc_user");
    }
  }, [user]);

  const loadProfile = async (userId) => {
    try {
      const data = await apiRequest(`/api/profile/${userId}`);
      setProfile({
        education: data.education || "",
        experience: data.experience || "",
        interests: data.interests || "",
      });
    } catch (error) {
      setStatus((prev) => ({ ...prev, profile: error.message }));
    }
  };

  const loadRecommendations = async (userId) => {
    try {
      const latest = await apiRequest(`/api/recommendation/latest/${userId}`);
      const list = await apiRequest(`/api/recommendation/history/${userId}`);
      setRecommendation(latest);
      setHistory(list);
    } catch (error) {
      setStatus((prev) => ({ ...prev, test: error.message }));
    }
  };

  const handleAuthChange = (event) => {
    const { name, value } = event.target;
    setAuthForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading((prev) => ({ ...prev, auth: true }));
    setStatus((prev) => ({ ...prev, auth: "" }));

    try {
      const data = await apiRequest("/api/login", {
        method: "POST",
        body: JSON.stringify({
          email: authForm.email,
          password: authForm.password,
        }),
      });
      setUser(data);
      setAuthForm({ full_name: "", email: "", password: "" });
    } catch (error) {
      setStatus((prev) => ({ ...prev, auth: error.message }));
    } finally {
      setLoading((prev) => ({ ...prev, auth: false }));
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setLoading((prev) => ({ ...prev, auth: true }));
    setStatus((prev) => ({ ...prev, auth: "" }));

    try {
      const data = await apiRequest("/api/register", {
        method: "POST",
        body: JSON.stringify(authForm),
      });
      setUser(data);
      setAuthForm({ full_name: "", email: "", password: "" });
    } catch (error) {
      setStatus((prev) => ({ ...prev, auth: error.message }));
    } finally {
      setLoading((prev) => ({ ...prev, auth: false }));
    }
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    if (!user) return;

    setLoading((prev) => ({ ...prev, profile: true }));
    setStatus((prev) => ({ ...prev, profile: "" }));

    try {
      await apiRequest(`/api/profile/${user.user_id}`, {
        method: "PUT",
        body: JSON.stringify(profile),
      });
      setStatus((prev) => ({ ...prev, profile: "Profile saved." }));
    } catch (error) {
      setStatus((prev) => ({ ...prev, profile: error.message }));
    } finally {
      setLoading((prev) => ({ ...prev, profile: false }));
    }
  };

  const handleStartTest = async () => {
    if (!user) return;

    setLoading((prev) => ({ ...prev, test: true }));
    setStatus((prev) => ({ ...prev, test: "" }));

    try {
      const data = await apiRequest(
        `/api/questions/random?count=${questionCount}`
      );
      setQuestions(data.questions || []);
      setAnswers({});
    } catch (error) {
      setStatus((prev) => ({ ...prev, test: error.message }));
    } finally {
      setLoading((prev) => ({ ...prev, test: false }));
    }
  };

  const handleAnswerSelect = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmitTest = async () => {
    if (!user) return;

    const unanswered = questions.filter(
      (item) => !answers[item.question_id]
    );
    if (unanswered.length > 0) {
      setStatus((prev) => ({
        ...prev,
        test: "Please answer every question before submitting.",
      }));
      return;
    }

    setLoading((prev) => ({ ...prev, test: true }));
    setStatus((prev) => ({ ...prev, test: "" }));

    try {
      const payload = {
        user_id: user.user_id,
        answers: questions.map((question) => ({
          question_id: question.question_id,
          option_id: answers[question.question_id],
        })),
      };
      const result = await apiRequest("/api/attempts", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setRecommendation(result);
      await loadRecommendations(user.user_id);
    } catch (error) {
      setStatus((prev) => ({ ...prev, test: error.message }));
    } finally {
      setLoading((prev) => ({ ...prev, test: false }));
    }
  };

  const handleLogout = () => {
    setUser(null);
    setProfile(EMPTY_PROFILE);
    setQuestions([]);
    setAnswers({});
    setRecommendation(null);
    setHistory([]);
    setStatus({ auth: "", profile: "", test: "" });
  };

  return (
    <div className="min-h-screen text-ink">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-cobalt/70">
              Career Counseling Platform
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-ink md:text-4xl">
              Find your best fit in CS and IT.
            </h1>
            <p className="mt-2 max-w-xl text-base text-ink/70">
              A simple database-driven system that simulates AI recommendations
              using structured questions.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-ink/20 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em]">
              Demo Ready
            </span>
            {user && (
              <button
                type="button"
                className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5"
                onClick={handleLogout}
              >
                Logout
              </button>
            )}
          </div>
        </header>

        {!user && (
          <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-3xl border border-ink/10 bg-white/80 p-8 shadow-soft">
              <h2 className="text-2xl font-semibold text-ink">
                Start with a quick login
              </h2>
              <p className="mt-2 text-sm text-ink/70">
                Use the demo credentials you create and store everything in
                SQLite.
              </p>
              <div className="mt-6 flex items-center gap-3 text-sm">
                <button
                  type="button"
                  className={`rounded-full px-4 py-2 font-semibold transition ${
                    authMode === "login"
                      ? "bg-ink text-white"
                      : "border border-ink/20 text-ink/70"
                  }`}
                  onClick={() => setAuthMode("login")}
                >
                  Login
                </button>
                <button
                  type="button"
                  className={`rounded-full px-4 py-2 font-semibold transition ${
                    authMode === "register"
                      ? "bg-ink text-white"
                      : "border border-ink/20 text-ink/70"
                  }`}
                  onClick={() => setAuthMode("register")}
                >
                  Register
                </button>
              </div>
              <form
                className="mt-6 grid gap-4"
                onSubmit={authMode === "login" ? handleLogin : handleRegister}
              >
                {authMode === "register" && (
                  <label className="grid gap-2 text-sm font-medium text-ink/80">
                    Full name
                    <input
                      name="full_name"
                      type="text"
                      value={authForm.full_name}
                      onChange={handleAuthChange}
                      className="rounded-2xl border border-ink/10 bg-white px-4 py-3 text-ink shadow-sm"
                      placeholder="Your name"
                      required
                    />
                  </label>
                )}
                <label className="grid gap-2 text-sm font-medium text-ink/80">
                  Email
                  <input
                    name="email"
                    type="email"
                    value={authForm.email}
                    onChange={handleAuthChange}
                    className="rounded-2xl border border-ink/10 bg-white px-4 py-3 text-ink shadow-sm"
                    placeholder="you@example.com"
                    required
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium text-ink/80">
                  Password
                  <input
                    name="password"
                    type="password"
                    value={authForm.password}
                    onChange={handleAuthChange}
                    className="rounded-2xl border border-ink/10 bg-white px-4 py-3 text-ink shadow-sm"
                      placeholder="password"
                    required
                  />
                </label>
                {status.auth && (
                  <p className="text-sm text-ember">{status.auth}</p>
                )}
                <button
                  type="submit"
                  disabled={loading.auth}
                  className="rounded-2xl bg-cobalt px-5 py-3 text-sm font-semibold text-white shadow-crisp transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading.auth
                    ? "Working..."
                    : authMode === "login"
                      ? "Login"
                      : "Create account"}
                </button>
              </form>
            </div>
            <div className="rounded-3xl border border-ink/10 bg-ink px-8 py-10 text-white shadow-soft">
              <h3 className="text-xl font-semibold">How the demo works</h3>
              <ul className="mt-4 space-y-3 text-sm text-white/80">
                <li>Register a user and save profile data.</li>
                <li>Answer 8-12 questions from a pool of 24.</li>
                <li>Every option maps to a CS/IT career field.</li>
                <li>The top score becomes your recommendation.</li>
              </ul>
              <div className="mt-6 rounded-2xl border border-white/20 bg-white/10 p-4">
                <p className="text-sm">
                  This is a simulated AI module designed for a database lab.
                  The real logic is pure SQL + Node.
                </p>
              </div>
            </div>
          </section>
        )}

        {user && (
          <section className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <div className="rounded-3xl border border-ink/10 bg-white/80 p-8 shadow-soft">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">Profile</h2>
                  <p className="text-sm text-ink/60">
                    Welcome, {user.full_name}. Keep your profile updated.
                  </p>
                </div>
                <span className="rounded-full bg-sage/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-sage">
                  Stored in SQL
                </span>
              </div>
              <form className="mt-6 grid gap-4" onSubmit={handleSaveProfile}>
                <label className="grid gap-2 text-sm font-medium text-ink/80">
                  Education
                  <input
                    name="education"
                    value={profile.education}
                    onChange={handleProfileChange}
                    className="rounded-2xl border border-ink/10 bg-white px-4 py-3 text-ink shadow-sm"
                    placeholder="BS in Computer Science"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium text-ink/80">
                  Experience
                  <input
                    name="experience"
                    value={profile.experience}
                    onChange={handleProfileChange}
                    className="rounded-2xl border border-ink/10 bg-white px-4 py-3 text-ink shadow-sm"
                    placeholder="Projects, internships, labs"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium text-ink/80">
                  Interests
                  <input
                    name="interests"
                    value={profile.interests}
                    onChange={handleProfileChange}
                    className="rounded-2xl border border-ink/10 bg-white px-4 py-3 text-ink shadow-sm"
                    placeholder="Web, AI, Cybersecurity"
                  />
                </label>
                {status.profile && (
                  <p className="text-sm text-sage">{status.profile}</p>
                )}
                <button
                  type="submit"
                  disabled={loading.profile}
                  className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-crisp transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading.profile ? "Saving..." : "Save profile"}
                </button>
              </form>
            </div>

            <div className="rounded-3xl border border-ink/10 bg-white/80 p-8 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">Career Test</h2>
                  <p className="text-sm text-ink/60">
                    Answer questions and let the database score your path.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">
                    Questions
                  </label>
                  <select
                    value={questionCount}
                    onChange={(event) =>
                      setQuestionCount(Number(event.target.value))
                    }
                    className="rounded-full border border-ink/20 bg-white px-3 py-2 text-sm"
                  >
                    {[8, 9, 10, 11, 12].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartTest}
                  disabled={loading.test}
                  className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-white shadow-crisp transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading.test ? "Loading..." : "Start new test"}
                </button>
                {questions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSubmitTest}
                    disabled={loading.test}
                    className="rounded-full border border-ink/20 px-5 py-2 text-sm font-semibold text-ink transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    Submit answers
                  </button>
                )}
              </div>

              {status.test && (
                <p className="mt-3 text-sm text-ember">{status.test}</p>
              )}

              {questions.length > 0 && (
                <div className="mt-6 space-y-4">
                  {questions.map((question, index) => (
                    <div
                      key={question.question_id}
                      className="rounded-2xl border border-ink/10 bg-white p-4"
                    >
                      <p className="text-sm font-semibold text-ink">
                        {index + 1}. {question.question_text}
                      </p>
                      <div className="mt-3 grid gap-2">
                        {question.options.map((option) => (
                          <label
                            key={option.option_id}
                            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                              answers[question.question_id] === option.option_id
                                ? "border-ink bg-ink/5"
                                : "border-ink/10"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`question-${question.question_id}`}
                              checked={
                                answers[question.question_id] === option.option_id
                              }
                              onChange={() =>
                                handleAnswerSelect(
                                  question.question_id,
                                  option.option_id
                                )
                              }
                            />
                            <span>{option.option_text}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {user && (
          <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div className="rounded-3xl border border-ink/10 bg-ink p-8 text-white shadow-soft">
              <h2 className="text-2xl font-semibold">Latest Recommendation</h2>
              <p className="mt-2 text-sm text-white/70">
                The system calculates the best match using your answers.
              </p>
              {recommendation ? (
                <div className="mt-6 rounded-2xl border border-white/20 bg-white/10 p-5">
                  <h3 className="text-xl font-semibold">
                    {recommendation.field_name}
                  </h3>
                  <p className="mt-2 text-sm text-white/80">
                    {recommendation.description}
                  </p>
                  <p className="mt-4 text-xs uppercase tracking-[0.25em] text-white/70">
                    Confidence: {Math.round(recommendation.confidence * 100)}%
                  </p>
                </div>
              ) : (
                <p className="mt-6 text-sm text-white/70">
                  Take the test to receive your first recommendation.
                </p>
              )}
            </div>
            <div className="rounded-3xl border border-ink/10 bg-white/80 p-8 shadow-soft">
              <h2 className="text-2xl font-semibold">History</h2>
              <p className="mt-2 text-sm text-ink/60">
                Every attempt is stored for later review.
              </p>
              {history.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {history.slice(0, 6).map((item) => (
                    <div
                      key={item.recommendation_id}
                      className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm"
                    >
                      <span>{item.field_name}</span>
                      <span className="text-ink/60">
                        {Math.round(item.confidence * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-ink/60">
                  No history yet. Start a test to see results here.
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
