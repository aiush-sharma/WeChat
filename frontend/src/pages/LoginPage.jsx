import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import AuthLayout from "../components/AuthLayout";
import { Eye, EyeOff, Heart, Loader2, Lock, Mail } from "lucide-react";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    login(formData);
  };

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Your next hello is waiting."
      description="Sign in to pick up where your Mayalu story left off."
      navPrompt="New to Mayalu?"
      navLink="Create account"
      navTo="/signup"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-sm font-bold text-[#514a45]"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-[#a19790]" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              className="input input-bordered h-12 w-full rounded-xl border-[#eaded5] bg-white pl-11 text-[#292521] focus:border-[#ec6847] focus:outline-none focus:ring-4 focus:ring-[#ec6847]/10"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-sm font-bold text-[#514a45]"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-[#a19790]" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              className="input input-bordered h-12 w-full rounded-xl border-[#eaded5] bg-white pl-11 pr-12 text-[#292521] focus:border-[#ec6847] focus:outline-none focus:ring-4 focus:ring-[#ec6847]/10"
              placeholder="Your password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8c8179] transition hover:text-[#514a45]"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ec6847] px-4 font-bold text-white shadow-[0_8px_18px_rgba(219,103,71,0.2)] transition hover:-translate-y-0.5 hover:bg-[#d95738] disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isLoggingIn}
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign in <Heart className="size-4 fill-current" />
            </>
          )}
        </button>
        <p className="text-center text-xs leading-5 text-[#8c8179]">
          By continuing, you agree to keep Mayalu kind and respectful.
        </p>
      </form>
    </AuthLayout>
  );
};
export default LoginPage;
