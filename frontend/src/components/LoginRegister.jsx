import { useState } from "react";
import { useLanguage } from "../LanguageContext";
import { ThemeToggle } from "../ThemeContext";
import { loginUser, registerUser } from "../dataApi";

/**
 * LoginRegister Component
 * Shows either login or register form based on the 'mode' state.
 * On success, calls onLoginSuccess with the user ID to switch to the main app.
 */
export default function LoginRegister({ onLoginSuccess }) {
  const { language, setLanguage, t, languageOptions, setShowLanguagePicker } = useLanguage();
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Login form
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });

  // Register form
  const [registerForm, setRegisterForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    monthlyBudget: "",
  });

  // ── Login handler ────────────────────────────────────────────────────

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await loginUser({
        username: loginForm.username,
        password: loginForm.password,
      });

      if (data.success) {
        setSuccess(t("loginSuccessful") || "Login successful! Redirecting...");
        localStorage.setItem("userId", data.userId);
        localStorage.setItem("username", data.username);
        // Apply pending budget from registration if no budget set yet for this user
        const pendingKey = `pendingBudget_${data.username}`;
        const pending = localStorage.getItem(pendingKey);
        if (pending && !localStorage.getItem(`budgetUser_budget_${data.userId}`)) {
          localStorage.setItem(`budgetUser_budget_${data.userId}`, pending);
          localStorage.removeItem(pendingKey);
        }
        setTimeout(() => onLoginSuccess(data.userId), 1000);
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("Error connecting to server: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Register handler ────────────────────────────────────────────────

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Client-side validation
    if (!registerForm.username.trim()) {
      setError(t("usernameRequired") || "Username is required");
      return;
    }
    if (!registerForm.email.trim()) {
      setError(t("emailRequired") || "Email is required");
      return;
    }
    if (registerForm.password.length < 6) {
      setError(t("passwordMinLength") || "Password must be at least 6 characters");
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      setError(t("passwordsDontMatch") || "Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser(registerForm);

      if (data.success) {
        // Save monthly budget to localStorage keyed by username so it loads after login
        if (registerForm.monthlyBudget && parseFloat(registerForm.monthlyBudget) > 0) {
          localStorage.setItem(`pendingBudget_${registerForm.username}`, String(parseFloat(registerForm.monthlyBudget)));
        }
        setSuccess(t("registerSuccessful") || "Registration successful! Redirecting to login...");
        setTimeout(() => {
          setMode("login");
          setRegisterForm({
            username: "",
            email: "",
            password: "",
            confirmPassword: "",
            firstName: "",
            lastName: "",
            monthlyBudget: "",
          });
          setError("");
          setSuccess("");
        }, 1500);
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err) {
      setError("Error connecting to server: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="form-container">
        {/* Back Arrow Button */}
        {mode === "register" && (
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
              setSuccess("");
              setRegisterForm({
                username: "",
                email: "",
                password: "",
                confirmPassword: "",
                firstName: "",
                lastName: "",
                monthlyBudget: "",
              });
            }}
            className="back-button"
            title={t("backToLogin")}
          >
            ←
          </button>
        )}

        {/* Logo & Header */}
        <div className="logo-section">
          <div className="logo-emoji">
            💰
          </div>
          <h1 className="main-title">
            STEVE BUDGET
          </h1>
          <p className="sub-title">
            {t("personalFinanceTracker")}
          </p>

          {/* Language Selector Bar */}
          <div className="auth-language-section">
            <div className="auth-language-pills">
              {languageOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  className={`auth-lang-btn ${language === opt.code ? "auth-lang-btn--active" : ""}`}
                  onClick={() => setLanguage(opt.code)}
                  title={opt.label}
                >
                  <span className="auth-lang-flag">
                    {opt.code === "en" ? "🇬🇧" : opt.code === "es" ? "🇪🇸" : opt.code === "fr" ? "🇫🇷" : "🇵🇹"}
                  </span>
                  <span className="auth-lang-code">{opt.code.toUpperCase()}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="auth-lang-modal-trigger"
              onClick={() => setShowLanguagePicker(true)}
              title={t("chooseLanguage")}
            >
              🌐 {t("changeLanguage")} <span>›</span>
            </button>
          </div>

          <div className="auth-theme-toggle">
            <ThemeToggle />
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="msg msg-error">
            ❌ {error}
          </div>
        )}

        {/* Success message */}
        {success && (
          <div className="msg msg-success">
            ✅ {success}
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === "login" ? (
          <form className="auth-form" onSubmit={handleLogin}>
            <label className="auth-label">
              {t("username")}
            </label>
            <input
              className="auth-input"
              type="text"
              placeholder={t("enterUsername")}
              value={loginForm.username}
              onChange={(e) =>
                setLoginForm({ ...loginForm, username: e.target.value })
              }
              disabled={loading}
            />

            <label className="auth-label">
              {t("password")}
            </label>
            <input
              className="auth-input"
              type="password"
              placeholder={t("enterPassword")}
              value={loginForm.password}
              onChange={(e) =>
                setLoginForm({ ...loginForm, password: e.target.value })
              }
              disabled={loading}
            />

            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading ? t("loggingIn") : t("login")}
            </button>
          </form>
        ) : (
          // REGISTER FORM
          <form onSubmit={handleRegister}>
            <label className="auth-label">
              {t("username")}
            </label>
            <input
              className="auth-input"
              type="text"
              placeholder={t("chooseUsername")}
              value={registerForm.username}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, username: e.target.value })
              }
              disabled={loading}
            />

            <label className="auth-label">
              {t("email")}
            </label>
            <input
              className="auth-input"
              type="email"
              placeholder={t("enterEmail")}
              value={registerForm.email}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, email: e.target.value })
              }
              disabled={loading}
            />

            <label className="auth-label">
              {t("firstName")}
            </label>
            <input
              className="auth-input"
              type="text"
              placeholder={t("firstNamePlaceholder")}
              value={registerForm.firstName}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, firstName: e.target.value })
              }
              disabled={loading}
            />

            <label className="auth-label">
              {t("lastName")}
            </label>
            <input
              className="auth-input"
              type="text"
              placeholder={t("lastNamePlaceholder")}
              value={registerForm.lastName}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, lastName: e.target.value })
              }
              disabled={loading}
            />

            <label className="auth-label">
              {t("password")}
            </label>
            <input
              className="auth-input"
              type="password"
              placeholder={t("minPassword")}
              value={registerForm.password}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, password: e.target.value })
              }
              disabled={loading}
            />

            <label className="auth-label">
              {t("confirmPassword")}
            </label>
            <input
              className="auth-input"
              type="password"
              placeholder={t("confirmPassword")}
              value={registerForm.confirmPassword}
              onChange={(e) =>
                setRegisterForm({
                  ...registerForm,
                  confirmPassword: e.target.value,
                })
              }
              disabled={loading}
            />

            <label className="auth-label">
              {t("monthlyBudgetOptional")}
            </label>
            <input
              className="auth-input auth-budget-input"
              type="number"
              min="1"
              step="1"
              placeholder={t("budgetExample")}
              value={registerForm.monthlyBudget}
              onChange={(e) =>
                setRegisterForm({ ...registerForm, monthlyBudget: e.target.value })
              }
              disabled={loading}
            />

            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading ? t("registering") : t("createAccount")}
            </button>
          </form>
        )}

        {/* Toggle between login/register */}
        {mode === "login" ? (
          <div className="toggle-section">
            <p className="toggle-text">
              {t("noAccount")}
            </p>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
                setSuccess("");
              }}
              className="secondary-btn"
            >
              {t("registerHere")}
            </button>
          </div>
        ) : (
          <div className="toggle-section">
            <p className="toggle-text">
              {t("alreadyHaveAccount")}
            </p>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setSuccess("");
              }}
              className="secondary-btn"
            >
              {t("loginHere")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
