
import { useState, useContext, useEffect } from "react";
import { getFromApi, loginUser, registerUser } from "../../Services/LoginService";
import { DataContext } from "../../Context/DataContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { EyeIcon, EyeOffIcon, LoaderCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const AuthForm = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();
  const { setIsAuthenticated, setUser } = useContext(DataContext);

  const passwordsMatch =
    password === confirmPassword && password.length > 0;

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const loginData = {
        Username: userName,
        Password: password,
      };

      const { error: loginError } = await loginUser(loginData);
      if (loginError) {
        setError(loginError);
        return;
      }

      const { data: userData } = await getFromApi("status");

      if (!userData) {
        setError("Could not load your profile. Please try again.");
        return;
      }

      setUser(userData);
      setIsAuthenticated(true);

      toast.success("Login Successful");

      const userRole = userData.roles?.[0];
      navigate(userRole === "Admin" ? "/admin/adminHome" : "/");

    } catch {
      setError("Unexpected error during login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");

    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const registerData = {
        Username: userName,
        EmailAddress: email,
        Password: password,
      };

      const { error } = await registerUser(registerData);

      if (error) {
        setError(error);
        return;
      }

      toast.success("Account created! Please verify via email.");

      setIsRegister(false);
      setPassword("");
      setConfirmPassword("");

    } catch {
      setError("Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleAuthMode = () => {
    if (loading) return;

    setError("");
    setIsRegister((prev) => !prev);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      aria-busy={loading}
      className="relative z-10 w-full max-w-md p-8 rounded-2xl border border-cyan-600/40 shadow-[0_0_25px_rgba(0,255,255,0.3)] bg-[#0f022c]/70 backdrop-blur-xl text-white"
    >
      <AnimatePresence mode="wait">
        <motion.h2
          key={isRegister ? "register" : "login"}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="text-3xl font-extrabold text-center mb-6 bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-purple-600 bg-clip-text text-transparent drop-shadow-[0_0_10px_#0ff]"
        >
          {isRegister ? "Create Account" : "Login"}
        </motion.h2>
      </AnimatePresence>

      {error && (
        <p role="alert" className="text-red-400 text-center mb-4">
          {error}
        </p>
      )}

      <form
        onSubmit={isRegister ? handleRegisterSubmit : handleLoginSubmit}
        className={`space-y-5 transition-opacity duration-200 ${
          loading ? "opacity-70" : ""
        }`}
      >
        {/* Username */}
        <div>
          <label className="block text-sm mb-1 text-cyan-300">
            Username
          </label>

          <input
            type="text"
            placeholder="Enter username"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required
            disabled={loading}
            autoComplete="username"
            className="w-full p-3 rounded-lg bg-[#0b0130]/60 border border-cyan-600/40 text-cyan-100 placeholder-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all duration-300 disabled:cursor-not-allowed"
          />
        </div>

        {/* Email */}
        <AnimatePresence initial={false}>
          {isRegister && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <label className="block text-sm mb-1 text-cyan-300">
                Email
              </label>

              <input
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                autoComplete="email"
                className="w-full p-3 rounded-lg bg-[#0b0130]/60 border border-cyan-600/40 text-cyan-100 placeholder-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all duration-300 disabled:cursor-not-allowed"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Password */}
        <div className="relative">
          <label className="block text-sm mb-1 text-cyan-300">
            Password
          </label>

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            autoComplete={isRegister ? "new-password" : "current-password"}
            className="w-full p-3 pr-10 rounded-lg bg-[#0b0130]/60 border border-cyan-600/40 text-cyan-100 placeholder-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all duration-300 disabled:cursor-not-allowed"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={loading}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-9 text-cyan-400 hover:text-fuchsia-400 transition"
          >
            {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
          </button>
        </div>

        {/* Confirm Password */}
        <AnimatePresence initial={false}>
          {isRegister && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="relative overflow-hidden"
            >
              <label className="block text-sm mb-1 text-cyan-300">
                Confirm Password
              </label>

              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
                autoComplete="new-password"
                className="w-full p-3 pr-10 rounded-lg bg-[#0b0130]/60 border border-cyan-600/40 text-cyan-100 placeholder-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 transition-all duration-300 disabled:cursor-not-allowed"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                disabled={loading}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="absolute right-3 top-9 text-cyan-400 hover:text-fuchsia-400 transition"
              >
                {showConfirmPassword ? (
                  <EyeOffIcon size={18} />
                ) : (
                  <EyeIcon size={18} />
                )}
              </button>

              {confirmPassword && (
                <p
                  className={`mt-1 text-sm ${
                    passwordsMatch ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {passwordsMatch
                    ? "✅ Passwords match"
                    : "❌ Passwords do not match"}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit Button */}
        <motion.button
          whileHover={!loading ? { scale: 1.03 } : {}}
          whileTap={!loading ? { scale: 0.97 } : {}}
          type="submit"
          disabled={loading}
          className="relative flex items-center justify-center gap-3 w-full py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-cyan-500 via-fuchsia-600 to-purple-600 hover:shadow-[0_0_20px_#0ff] transition-all duration-300 disabled:opacity-80 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin text-white"
                aria-hidden="true"
              />

              <span>
                {isRegister ? "Creating Account..." : "Logging In..."}
              </span>
            </>
          ) : (
            <span>{isRegister ? "Register" : "Login"}</span>
          )}
        </motion.button>

        {/* Screen reader loading announcement */}
        <span className="sr-only" role="status" aria-live="polite">
          {loading
            ? isRegister
              ? "Creating your account. Please wait."
              : "Logging in. Please wait."
            : ""}
        </span>
      </form>

      {/* Toggle */}
      <p className="mt-4 text-sm text-center text-cyan-300">
        {isRegister
          ? "Already have an account?"
          : "Don't have an account?"}{" "}

        <button
          type="button"
          onClick={toggleAuthMode}
          disabled={loading}
          className="text-fuchsia-400 hover:text-cyan-400 transition disabled:opacity-50"
        >
          {isRegister ? "Login" : "Register"}
        </button>
      </p>
    </motion.div>
  );
};

export default AuthForm;
