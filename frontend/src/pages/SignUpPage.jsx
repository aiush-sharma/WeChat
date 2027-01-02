import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import toast from "react-hot-toast";

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const {
    signup,
    verifySignupEmail,
    resendSignupCode,
    cancelSignupVerification,
    pendingVerificationEmail,
    isSigningUp,
    isVerifyingSignupEmail,
    isResendingSignupCode,
  } = useAuthStore();

  const validateForm = () => {
    if (!formData.fullName.trim()) return toast.error("Full name is required");
    if (!formData.email.trim()) return toast.error("Email is required");
    if (!/\S+@\S+\.\S+/.test(formData.email)) return toast.error("Invalid email format");
    if (!formData.password) return toast.error("Password is required");
    if (formData.password.length < 6) return toast.error("Password must be at least 6 characters");

    return true;
  };

  const handleSignup = (e) => {
    e.preventDefault();

    const success = validateForm();

    if (success === true) signup(formData);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter the 6-digit verification code");
      return;
    }
    await verifySignupEmail(otp);
  };

  const handleUseDifferentEmail = () => {
    cancelSignupVerification();
    setOtp("");
  };

  return (
    <AuthLayout
      eyebrow={pendingVerificationEmail ? "Almost there" : "Create your profile"}
      title={
        pendingVerificationEmail
          ? "Verify your email."
          : "Start with a hello."
      }
      description={
        pendingVerificationEmail
          ? `Enter the six-digit code we sent to ${pendingVerificationEmail}.`
          : "Join Mayalu, meet people who catch your eye, and see where a conversation goes."
      }
      navPrompt="Already on Mayalu?"
      navLink="Sign in"
      navTo="/login"
    >
      <form
        onSubmit={pendingVerificationEmail ? handleVerify : handleSignup}
        className="space-y-5"
      >
        {pendingVerificationEmail ? (
          <div>
            <label
              className="mb-2 block text-sm font-bold text-[#514a45]"
              htmlFor="signup-otp"
            >
              Verification code
            </label>
            <input
              id="signup-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              className="input input-bordered h-14 w-full rounded-xl border-[#eaded5] bg-white text-center text-xl tracking-[0.5em] text-[#292521] focus:border-[#ec6847] focus:outline-none focus:ring-4 focus:ring-[#ec6847]/10"
              placeholder="000000"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              required
            />
          </div>
        ) : (
          <>
            <div>
              <label
                htmlFor="signup-name"
                className="mb-2 block text-sm font-bold text-[#514a45]"
              >
                Your name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-[#a19790]" />
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  className="input input-bordered h-12 w-full rounded-xl border-[#eaded5] bg-white pl-11 text-[#292521] focus:border-[#ec6847] focus:outline-none focus:ring-4 focus:ring-[#ec6847]/10"
                  placeholder="Your full name"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="mb-2 block text-sm font-bold text-[#514a45]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-[#a19790]" />
                <input
                  id="signup-email"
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
                htmlFor="signup-password"
                className="mb-2 block text-sm font-bold text-[#514a45]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-[#a19790]" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={6}
                  required
                  className="input input-bordered h-12 w-full rounded-xl border-[#eaded5] bg-white pl-11 pr-12 text-[#292521] focus:border-[#ec6847] focus:outline-none focus:ring-4 focus:ring-[#ec6847]/10"
                  placeholder="At least 6 characters"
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
          </>
        )}

        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ec6847] px-4 font-bold text-white shadow-[0_8px_18px_rgba(219,103,71,0.2)] transition hover:-translate-y-0.5 hover:bg-[#d95738] disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isSigningUp || isVerifyingSignupEmail}
        >
          {isSigningUp || isVerifyingSignupEmail ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              {isSigningUp ? "Sending code..." : "Verifying..."}
            </>
          ) : pendingVerificationEmail ? (
            "Verify email"
          ) : (
            "Send verification code"
          )}
        </button>
      </form>

      {pendingVerificationEmail && (
        <div className="mt-5 flex items-center justify-between border-t border-[#f1e9e3] pt-4 text-sm">
          <button
            type="button"
            className="font-bold text-[#d85b3c] transition hover:text-[#b7492e] disabled:opacity-60"
            onClick={resendSignupCode}
            disabled={isResendingSignupCode}
          >
            {isResendingSignupCode ? "Sending..." : "Resend code"}
          </button>
          <button
            type="button"
            className="font-semibold text-[#766d66] transition hover:text-[#514a45]"
            onClick={handleUseDifferentEmail}
          >
            Use a different email
          </button>
        </div>
      )}
    </AuthLayout>
  );
};
export default SignUpPage;
