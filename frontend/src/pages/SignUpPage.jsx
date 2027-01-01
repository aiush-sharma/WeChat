import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Eye, EyeOff, Heart, Loader2, Lock, Mail, User } from "lucide-react";
import { Link } from "react-router-dom";

import AuthImagePattern from "../components/AuthImagePattern";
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
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* left side */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* LOGO */}
          <div className="text-center mb-8">
            <div className="flex flex-col items-center gap-2 group">
              <div
                className="size-12 rounded-xl bg-primary/10 flex items-center justify-center 
              group-hover:bg-primary/20 transition-colors"
              >
                <Heart className="size-6 fill-current text-rose-500" />
              </div>
              <h1 className="text-2xl font-bold mt-2">
                {pendingVerificationEmail ? "Verify your email" : "Join Mayalu"}
              </h1>
              <p className="text-base-content/60">
                {pendingVerificationEmail
                  ? `Enter the code we sent to ${pendingVerificationEmail}.`
                  : "Create your profile and meet someone new."}
              </p>
            </div>
          </div>

          <form
            onSubmit={pendingVerificationEmail ? handleVerify : handleSignup}
            className="space-y-6"
          >
            {pendingVerificationEmail ? (
              <div className="form-control">
                <label className="label" htmlFor="signup-otp">
                  <span className="label-text font-medium">Verification code</span>
                </label>
                <input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="input input-bordered w-full text-center text-xl tracking-[0.4em]"
                  placeholder="000000"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required
                />
              </div>
            ) : (
              <>
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Full Name</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="size-5 text-base-content/40" />
                    </div>
                    <input
                      type="text"
                      className="input input-bordered w-full pl-10"
                      placeholder="John Doe"
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Email</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="size-5 text-base-content/40" />
                    </div>
                    <input
                      type="email"
                      className="input input-bordered w-full pl-10"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Password</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="size-5 text-base-content/40" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      className="input input-bordered w-full pl-10"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="size-5 text-base-content/40" />
                      ) : (
                        <Eye className="size-5 text-base-content/40" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full"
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
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                className="link link-primary"
                onClick={resendSignupCode}
                disabled={isResendingSignupCode}
              >
                {isResendingSignupCode ? "Sending..." : "Resend code"}
              </button>
              <button
                type="button"
                className="link"
                onClick={handleUseDifferentEmail}
              >
                Use a different email
              </button>
            </div>
          )}

          <div className="text-center">
            <p className="text-base-content/60">
              Already have an account?{" "}
              <Link to="/login" className="link link-primary">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* right side */}

      <AuthImagePattern
        title="Your next story starts here"
        subtitle="Discover new connections, get to know each other, and see where it leads."
      />
    </div>
  );
};
export default SignUpPage;
