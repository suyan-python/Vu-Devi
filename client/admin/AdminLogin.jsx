// src/pages/AdminLogin.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, User, ShieldCheck, Fingerprint, Activity } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        },
      );

      const data = await res.json();
      if (data.success) {
        localStorage.setItem("adminToken", data.token);
        navigate("/admin");
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Login failed, try again.", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#10090c] px-4 py-10">
      {/* Red Gradient Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(127,29,29,0.45),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(220,38,38,0.16),_transparent_50%)]" />

      {/* Ambient Red Glows */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-red-600/15 blur-[110px]"
      />

      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-40 -right-20 h-[500px] w-[500px] rounded-full bg-rose-700/15 blur-[120px]"
      />

      {/* Technical Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(248,113,113,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(248,113,113,0.5) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Login Container */}
      <motion.div
        className="relative z-10 w-full max-w-[430px]"
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Main Card */}
        <div className="relative overflow-hidden rounded-2xl border border-red-500/15 bg-[#1b1015]/95 shadow-[0_30px_100px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
          {/* Top Gradient Accent */}
          <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-transparent via-red-500 to-rose-700" />

          {/* Header */}
          <div className="relative px-8 pb-7 pt-10 text-center">
            {/* Icon Container */}
            <div className="relative mx-auto mb-6 flex h-[76px] w-[76px] items-center justify-center rounded-2xl border border-red-400/20 bg-gradient-to-br from-red-500/20 to-rose-900/20 shadow-[0_0_40px_rgba(220,38,38,0.12)]">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.07] to-transparent" />
              <ShieldCheck className="relative text-red-400" size={34} />

              <div className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#101e2b] bg-red-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
            </div>

            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.35em] text-red-400">
              Vu Devi Services
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Admin <span className="text-red-400">Portal</span>
            </h1>

            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              Authenticate to continue.
            </p>
          </div>

          {/* Divider */}
          <div className="mx-8 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5 px-8 py-8">
            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 rounded-lg border border-red-400/20 bg-red-500/10 p-4"
              >
                <Activity size={17} className="shrink-0 text-red-400" />
                <p className="text-xs font-medium leading-relaxed text-red-300">
                  {error}
                </p>
              </motion.div>
            )}

            {/* Email */}
            <div className="group">
              <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400 transition-colors group-focus-within:text-red-400">
                Identity Identifier
              </label>

              <div className="relative">
                <User
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-red-400"
                  size={17}
                />

                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Admin ID"
                  className="w-full rounded-lg border border-white/10 bg-[#120b0f]/90 py-4 pl-12 pr-4 text-sm text-white outline-none transition-all duration-300 placeholder:text-slate-600 hover:border-red-400/30 focus:border-red-500/70 focus:bg-[#1a0d12] focus:shadow-[0_0_20px_rgba(220,38,38,0.10)]"
                />
              </div>
            </div>

            {/* Password */}
            <div className="group">
              <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400 transition-colors group-focus-within:text-red-400">
                Encrypted Access Key
              </label>

              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-red-400"
                  size={17}
                />

                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-white/10 bg-[#120b0f]/90 py-4 pl-12 pr-4 text-sm text-white outline-none transition-all duration-300 placeholder:text-slate-600 hover:border-red-400/30 focus:border-red-500/70 focus:bg-[#1a0d12] focus:shadow-[0_0_20px_rgba(220,38,38,0.10)]"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="group relative mt-3 flex w-full items-center justify-center gap-3 overflow-hidden rounded-lg bg-gradient-to-r from-red-800 via-red-700 to-rose-700 py-4 text-xs font-bold tracking-[0.2em] text-white shadow-[0_8px_30px_rgba(185,28,28,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:from-red-700 hover:via-red-600 hover:to-rose-600 hover:shadow-[0_12px_35px_rgba(220,38,38,0.3)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

              <span className="relative flex items-center gap-3">
                {loading ? (
                  <>
                    <motion.span
                      className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                    VERIFYING ACCESS...
                  </>
                ) : (
                  <>
                    AUTHENTICATE
                    <Lock size={15} />
                  </>
                )}
              </span>
            </button>
          </form>

          {/* Footer */}
          <div className="border-t border-white/[0.07] bg-[#140b10]/80 px-8 py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-red-400" />

                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                  Secure Administrative Access
                </span>
              </div>

              <span className="rounded border border-red-400/20 bg-red-500/10 px-2 py-1 text-[8px] font-bold tracking-wider text-red-400">
                PROTECTED
              </span>
            </div>

            <p className="mt-3 text-center text-[9px] tracking-wide text-slate-600">
              © {new Date().getFullYear()} Vu Devi Services Pvt. Ltd.
            </p>
          </div>
        </div>

        {/* Bottom System Information */}
        <div className="mt-6 flex items-center justify-center gap-2 text-[9px] font-medium uppercase tracking-[0.2em] text-slate-600">
          <Lock size={11} />
          Authorized Personnel Only
        </div>
      </motion.div>
    </div>
  );
}
