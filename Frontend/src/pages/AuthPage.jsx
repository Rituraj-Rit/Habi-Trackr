import { useCallback, useEffect, useRef, useState, lazy, Suspense } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Shield,
  Flame,
  CheckCircle2,
  Lock,
  Mail,
  User,
  AtSign,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";
import gsap from "gsap";
import { useAuth as useClerkAuth, useSignIn, useSignUp } from "@clerk/react";
import { useAuth as useAppAuth } from "../context/AuthContext";
import ThemeToggleButton from "../components/common/ThemeToggleButton";

const Ferrofluid = lazy(() => import("../components/react-bits/Ferrofluid"));

const clerkAuthMessages = {
  form_identifier_not_found: "No account found with this email. Please check the spelling or sign up.",
  form_password_incorrect: "Incorrect password. Try signing in with an email code or reset your password.",
  strategy_for_user_invalid: "Password sign-in is not enabled for this account. Try email code sign-in.",
  user_locked: "This account is temporarily locked due to multiple failed attempts.",
  user_banned: "This account has been restricted by administrators.",
  user_deactivated: "This account is deactivated.",
  not_allowed_access: "Access denied. Check your Clerk project permissions.",
};

const errorMessage = (error) => {
  const clerkError = error?.errors?.[0];
  if (clerkError?.code && clerkAuthMessages[clerkError.code]) {
    return clerkAuthMessages[clerkError.code];
  }
  const message = clerkError?.longMessage || clerkError?.message || error?.longMessage || error?.message;
  if (error?.name === "ClerkOfflineError" || /network error|failed to fetch|fetch failed/i.test(message || "")) {
    return "Could not connect to authentication server. Check your internet connection.";
  }
  return message || "Authentication failed. Please verify your details.";
};

const ensureNoError = ({ error }) => {
  if (error) throw error;
};

export default function AuthPage({ mode = "login" }) {
  const navigate = useNavigate();
  const { isLoaded: authLoaded, isSignedIn } = useClerkAuth();
  const { setSignInTransition } = useAppAuth();
  const { signIn, fetchStatus: signInStatus } = useSignIn();
  const { signUp, fetchStatus: signUpStatus, errors: signUpErrors } = useSignUp();

  const [stage, setStage] = useState(
    mode === "register" ? "register" : mode === "forgot" || mode === "reset" ? "forgot" : "login"
  );
  const [method, setMethod] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const actionInProgress = useRef(false);
  const lastSignUpError = useRef("");
  const [resendSeconds, setResendSeconds] = useState(0);
  const [isCompact, setIsCompact] = useState(() => window.matchMedia("(max-width: 1023px)").matches);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");

  const formCardRef = useRef(null);

  const isBusy = busy || signInStatus === "fetching" || signUpStatus === "fetching";

  const showError = useCallback((error) => {
    const message = errorMessage(error);
    if (message !== lastSignUpError.current) {
      lastSignUpError.current = message;
      toast.error(message);
    }
  }, []);

  useEffect(() => {
    const compactQuery = window.matchMedia("(max-width: 1023px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreferences = () => {
      setIsCompact(compactQuery.matches);
      setReduceMotion(motionQuery.matches);
    };
    compactQuery.addEventListener("change", updatePreferences);
    motionQuery.addEventListener("change", updatePreferences);
    return () => {
      compactQuery.removeEventListener("change", updatePreferences);
      motionQuery.removeEventListener("change", updatePreferences);
    };
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = window.setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  useEffect(() => {
    const error =
      signUpErrors.global?.[0] ||
      Object.values(signUpErrors.fields).find(Boolean);
    if (!error) {
      lastSignUpError.current = "";
      return;
    }

    showError(error);
  }, [showError, signUpErrors]);

  // GSAP Entrance animation on stage change
  useEffect(() => {
    if (reduceMotion || !formCardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".auth-animate-field", {
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
      });
    }, formCardRef);

    return () => ctx.revert();
  }, [stage, method, reduceMotion]);

  const run = async (action, { signInTransition = false } = {}) => {
    if (actionInProgress.current) return;
    actionInProgress.current = true;
    setBusy(true);
    if (signInTransition) setSignInTransition(true);
    let keepSignInTransition = false;
    try {
      const actionResult = await action();
      keepSignInTransition = signInTransition && actionResult === true;
    } catch (error) {
      showError(error);
    } finally {
      actionInProgress.current = false;
      setBusy(false);
      if (signInTransition && !keepSignInTransition) setSignInTransition(false);
    }
  };

  const finishSignIn = async (flow) => {
    ensureNoError(
      await flow.finalize({
        navigate: ({ decorateUrl }) => {
          const destination = decorateUrl("/dashboard");
          if (/^https?:\/\//i.test(destination)) {
            window.location.assign(destination);
          } else {
            navigate(destination, { replace: true });
          }
        },
      })
    );
    return true;
  };

  const finishSignUp = async () => {
    if (signUp.status !== "complete") return false;
    ensureNoError(
      await signUp.finalize({
        navigate: ({ decorateUrl }) => {
          const destination = decorateUrl("/dashboard");
          if (/^https?:\/\//i.test(destination)) {
            window.location.assign(destination);
          } else {
            navigate(destination, { replace: true });
          }
        },
      })
    );
    return true;
  };

  const completeSignUp = async () => {
    if (signUp.status !== "complete") {
      const nameParts = fullName.trim().split(/\s+/).filter(Boolean);
      const availableValues = {
        first_name: { field: "firstName", value: nameParts[0] || "" },
        last_name: { field: "lastName", value: nameParts.slice(1).join(" ") },
        username: { field: "username", value: username.trim().toLowerCase() },
        email_address: { field: "emailAddress", value: email.trim() },
        password: { field: "password", value: password },
      };
      const updates = {};
      const missingDetails = [];

      for (const field of signUp.missingFields) {
        const detail = availableValues[field];
        if (!detail?.value) {
          missingDetails.push(field);
          continue;
        }
        updates[detail.field] = detail.value;
      }

      if (missingDetails.length) {
        setStage("register");
        throw new Error(`Required fields: ${missingDetails.join(", ")}.`);
      }
      if (Object.keys(updates).length) {
        ensureNoError(await signUp.update(updates));
      }
      if (signUp.status !== "complete") {
        setStage("register");
        throw new Error(`Sign-up still requires: ${signUp.missingFields.join(", ")}.`);
      }
    }
    await finishSignUp();
  };

  const startSignUp = (event) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    run(async () => {
      if (
        signUp.status === "complete" ||
        (signUp.verifications.emailAddress.status === "verified" &&
          signUp.emailAddress?.toLowerCase() === email.trim().toLowerCase())
      ) {
        await completeSignUp();
        return;
      }

      ensureNoError(
        await signUp.password({
          emailAddress: email.trim(),
          password,
          unsafeMetadata: { fullName: fullName.trim(), username: username.trim().toLowerCase() },
        })
      );

      if (signUp.status === "complete" || signUp.verifications.emailAddress.status === "verified") {
        await completeSignUp();
        return;
      }

      ensureNoError(await signUp.verifications.sendEmailCode());
      setCode("");
      setResendSeconds(30);
      setStage("signup_verify");
      toast.success("Verification code sent to your email");
    });
  };

  const startPasswordSignIn = (event) => {
    event.preventDefault();
    run(async () => {
      ensureNoError(await signIn.password({ emailAddress: email.trim(), password }));
      if (signIn.status === "complete") {
        return await finishSignIn(signIn);
      } else if (signIn.status === "needs_second_factor" || signIn.status === "needs_client_trust") {
        const emailFactor = signIn.supportedSecondFactors.find(
          (factor) => factor.strategy === "email_code"
        );
        if (!emailFactor) throw new Error("Complete the additional verification method configured.");
        ensureNoError(await signIn.mfa.sendEmailCode());
        setStage("mfa_verify");
        setCode("");
        setResendSeconds(30);
        toast.success("A verification code was sent to your email");
      } else {
        throw new Error("Additional sign-in step required by your Clerk configuration.");
      }
    }, { signInTransition: true });
  };

  const startEmailCodeSignIn = (event) => {
    event.preventDefault();
    run(async () => {
      ensureNoError(await signIn.create({ identifier: email.trim() }));
      ensureNoError(await signIn.emailCode.sendCode());
      setCode("");
      setResendSeconds(30);
      setStage("login_verify");
      toast.success("Sign-in code sent to your email");
    });
  };

  const startPasswordReset = (event) => {
    event.preventDefault();
    run(async () => {
      ensureNoError(await signIn.create({ identifier: email.trim() }));
      ensureNoError(await signIn.resetPasswordEmailCode.sendCode());
      setCode("");
      setResendSeconds(30);
      setStage("reset_verify");
      toast.success("Password reset code sent to your email");
    });
  };

  const verifyCode = (event) => {
    event.preventDefault();
    run(async () => {
      if (stage === "signup_verify") {
        if (
          signUp.status !== "complete" &&
          signUp.verifications.emailAddress.status !== "verified"
        ) {
          ensureNoError(await signUp.verifications.verifyEmailCode({ code: code.trim() }));
        }
        await completeSignUp();
        return;
      }
      if (stage === "login_verify") {
        ensureNoError(await signIn.emailCode.verifyCode({ code: code.trim() }));
        if (signIn.status === "complete") {
          return await finishSignIn(signIn);
        } else if (signIn.status === "needs_second_factor") {
          const emailFactor = signIn.supportedSecondFactors.find(
            (factor) => factor.strategy === "email_code"
          );
          if (!emailFactor) throw new Error("Verification strategy unavailable.");
          ensureNoError(await signIn.mfa.sendEmailCode());
          setStage("mfa_verify");
          setCode("");
          setResendSeconds(30);
        } else {
          throw new Error("Sign-in verification incomplete. Please try again.");
        }
        return;
      }
      if (stage === "mfa_verify") {
        ensureNoError(await signIn.mfa.verifyEmailCode({ code: code.trim() }));
        if (signIn.status !== "complete") throw new Error("Verification incomplete.");
        return await finishSignIn(signIn);
      }
      ensureNoError(await signIn.resetPasswordEmailCode.verifyCode({ code: code.trim() }));
      if (signIn.status !== "needs_new_password")
        throw new Error("The reset code could not be verified.");
      setStage("new_password");
    }, { signInTransition: stage === "login_verify" || stage === "mfa_verify" });
  };

  const submitNewPassword = (event) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    run(async () => {
      ensureNoError(
        await signIn.resetPasswordEmailCode.submitPassword({
          password,
          signOutOfOtherSessions: true,
        })
      );
      if (signIn.status !== "complete") throw new Error("Password reset incomplete.");
      await finishSignIn(signIn);
      toast.success("Password updated successfully");
    });
  };

  const resendCode = () =>
    run(async () => {
      if (stage === "signup_verify") {
        if (signUp.status === "complete" || signUp.verifications.emailAddress.status === "verified") {
          await completeSignUp();
          return;
        }
        ensureNoError(await signUp.verifications.sendEmailCode());
      } else if (stage === "login_verify") ensureNoError(await signIn.emailCode.sendCode());
      else if (stage === "mfa_verify") ensureNoError(await signIn.mfa.sendEmailCode());
      else ensureNoError(await signIn.resetPasswordEmailCode.sendCode());
      setResendSeconds(30);
      toast.success("A fresh code has been dispatched");
    });

  const goTo = (s) => {
    setCode("");
    setStage(s);
  };

  if (!authLoaded) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "var(--bg-canvas)",
          color: "var(--text-secondary)",
          fontSize: "14px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "18px",
              height: "18px",
              border: "2px solid rgba(155, 242, 114, 0.25)",
              borderTopColor: "var(--accent-primary)",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
            }}
          />
          <span>Authenticating session...</span>
        </div>
      </div>
    );
  }

  if (isSignedIn) return <Navigate to="/dashboard" replace />;

  return (
    <div
      className="auth-page-shell"
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "transparent",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* LEFT PANE: 3D Ferrofluid Visual Showcase (Desktop >= 1024px) */}
      <div
        className="auth-visual-pane"
        style={{
          flex: 1,
          position: "relative",
          background: "radial-gradient(circle at 40% 40%, #193940 0%, var(--bg-canvas) 100%)",
          borderRight: "1px solid var(--border-subtle)",
          display: "none",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px",
          overflow: "hidden",
        }}
      >
        {/* WebGL Ferrofluid Visual */}
        {!isCompact && !reduceMotion && (
          <Suspense fallback={null}>
            <div style={{ position: "absolute", inset: 0, opacity: 0.65 }}>
              <Ferrofluid
                scale={1.4}
                brightness={1.1}
                spikeHeight={1.1}
                sharpness={2.2}
                flowDirection="down"
                speed={0.4}
                mouseStrength={0.8}
              />
            </div>
          </Suspense>
        )}

        {/* Ambient Overlay Vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(13, 32, 36, 0.48) 0%, rgba(13, 32, 36, 0.84) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Top Branding */}
        <div style={{ position: "relative", zIndex: 10 }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              textDecoration: "none",
              color: "var(--text-heading)",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "var(--gradient-primary)",
                color: "#193940",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
                fontSize: "18px",
                boxShadow: "0 0 20px rgba(155, 242, 114, 0.4)",
              }}
            >
              H
            </div>
            <span style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              HabiTrackr
            </span>
          </Link>
        </div>

        {/* Center Philosophy Statement */}
        <div style={{ position: "relative", zIndex: 10, maxWidth: "520px", margin: "auto 0" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 10px",
              borderRadius: "100px",
              background: "rgba(155, 242, 114, 0.15)",
              border: "1px solid rgba(155, 242, 114, 0.25)",
              color: "var(--accent-primary)",
              fontSize: "11px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              marginBottom: "20px",
            }}
          >
            <Sparkles size={12} />
            <span>Futuristic Protocol</span>
          </div>

          <h2
            style={{
              fontSize: "clamp(30px, 3.2vw, 44px)",
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.03em",
              color: "#DCE6F2",
              margin: "0 0 20px",
            }}
          >
            The architecture of daily compounding.
          </h2>

          <p style={{ fontSize: "16px", lineHeight: 1.6, color: "#BAC8D9", margin: 0 }}>
            Transform solitary discipline into collective momentum with cryptographic streaks,
            mutual accountability partners, and live telemetry.
          </p>

          {/* Social Proof Metric Chips */}
          <div style={{ display: "flex", gap: "12px", marginTop: "32px", flexWrap: "wrap" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 14px",
                borderRadius: "12px",
                background: "rgba(25, 57, 64, 0.6)",
                border: "1px solid rgba(186, 200, 217, 0.2)",
                backdropFilter: "blur(12px)",
              }}
            >
              <CheckCircle2 size={15} color="#9BF272" />
              <span style={{ fontSize: "12.5px", fontWeight: 600, color: "#DCE6F2" }}>
                99.4% Protocol Adherence
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 14px",
                borderRadius: "12px",
                background: "rgba(25, 57, 64, 0.6)",
                border: "1px solid rgba(186, 200, 217, 0.2)",
                backdropFilter: "blur(12px)",
              }}
            >
              <Flame size={15} color="#9BF272" />
              <span style={{ fontSize: "12.5px", fontWeight: 600, color: "#DCE6F2" }}>
                4.8x Momentum Multiplier
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Security Assurance */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            color: "var(--text-secondary)",
            fontSize: "12px",
          }}
        >
          <Shield size={14} color="#7ABF5A" />
          <span>Zero-Knowledge Authentication Powered by Clerk Infrastructure</span>
        </div>
      </div>

      {/* RIGHT PANE: Modern Interactive Authentication Form */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "40px 24px",
          position: "relative",
          zIndex: 10,
          background: "transparent",
        }}
      >
        {/* Subtle Ambient Glow for mobile */}
        <div
          style={{
            position: "absolute",
            width: "min(350px, calc(100vw - 32px))",
            height: "min(350px, calc(100vw - 32px))",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(155, 242, 114, 0.12) 0%, transparent 70%)",
            filter: "blur(60px)",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />

        {/* Back Link & Mobile Logo */}
        <div
          style={{
            width: "100%",
            maxWidth: "440px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "28px",
            position: "relative",
            zIndex: 10,
          }}
        >
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "var(--text-secondary)",
              fontSize: "13px",
              textDecoration: "none",
              transition: "color 0.2s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text-heading)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
          >
            <ArrowLeft size={14} />
            <span>Back to site</span>
          </Link>

          <ThemeToggleButton className="theme-toggle--auth" showLabel />
        </div>

        {/* Form Container Card */}
        <div
          ref={formCardRef}
          className="auth-form-card glass-card"
          style={{
            width: "100%",
            maxWidth: "440px",
            background: "var(--bg-surface)",
            border: "1px solid rgba(255, 255, 255, 0.10)",
            borderRadius: "24px",
            padding: "36px 32px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.7), 0 0 30px rgba(155, 242, 114, 0.05)",
            position: "relative",
            zIndex: 10,
          }}
        >
          {/* STAGE: LOGIN */}
          {stage === "login" && (
            <>
              <div className="auth-animate-field" style={{ marginBottom: "24px" }}>
                <h1 style={{ fontSize: "24px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px", letterSpacing: "-0.02em" }}>
                  Welcome back
                </h1>
                <p style={{ fontSize: "14px", color: "var(--text-secondary)", margin: 0 }}>
                  Enter your credentials to access your daily habits.
                </p>
              </div>

              {/* Method Switcher Tabs */}
              <div
                className="auth-animate-field"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  background: "var(--bg-surface)",
                  padding: "4px",
                  borderRadius: "12px",
                  border: "1px solid var(--border-subtle)",
                  marginBottom: "20px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setMethod("password")}
                  style={{
                    padding: "8px",
                    borderRadius: "8px",
                    border: 0,
                    background: method === "password" ? "var(--bg-surface-elevated)" : "transparent",
                    color: method === "password" ? "var(--text-heading)" : "var(--text-secondary)",
                    fontWeight: 600,
                    fontSize: "12.5px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    boxShadow: method === "password" ? "0 2px 8px rgba(0,0,0,0.4)" : "none",
                  }}
                >
                  Password
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("otp")}
                  style={{
                    padding: "8px",
                    borderRadius: "8px",
                    border: 0,
                    background: method === "otp" ? "var(--bg-surface-elevated)" : "transparent",
                    color: method === "otp" ? "var(--text-heading)" : "var(--text-secondary)",
                    fontWeight: 600,
                    fontSize: "12.5px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    boxShadow: method === "otp" ? "0 2px 8px rgba(0,0,0,0.4)" : "none",
                  }}
                >
                  Email Code
                </button>
              </div>

              <form onSubmit={method === "password" ? startPasswordSignIn : startEmailCodeSignIn}>
                <div className="auth-animate-field" style={{ marginBottom: "16px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    Email Address
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <Mail
                      size={16}
                      style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      autoComplete="email"
                      required
                      style={{
                        width: "100%",
                        height: "44px",
                        background: "var(--bg-input)",
                        border: "1px solid var(--border-default)",
                        borderRadius: "12px",
                        padding: "0 14px 0 42px",
                        color: "var(--text-heading)",
                        fontSize: "14px",
                        outline: "none",
                        transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "var(--accent-primary)";
                        e.target.style.boxShadow = "0 0 0 3px rgba(155, 242, 114, 0.15)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "var(--border-default)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>
                </div>

                {method === "password" && (
                  <div className="auth-animate-field" style={{ marginBottom: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <label
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: "var(--text-heading)",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                        }}
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => goTo("forgot")}
                        style={{
                          border: 0,
                          background: "none",
                          color: "var(--accent-primary)",
                          fontSize: "12px",
                          fontWeight: 500,
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        Forgot password?
                      </button>
                    </div>

                    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                      <Lock
                        size={16}
                        style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
                      />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        autoComplete="current-password"
                        required
                        style={{
                          width: "100%",
                          height: "44px",
                          background: "var(--bg-input)",
                          border: "1px solid var(--border-default)",
                          borderRadius: "12px",
                          padding: "0 44px 0 42px",
                          color: "var(--text-heading)",
                          fontSize: "14px",
                          outline: "none",
                          transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = "var(--accent-primary)";
                          e.target.style.boxShadow = "0 0 0 3px rgba(155, 242, 114, 0.15)";
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = "var(--border-default)";
                          e.target.style.boxShadow = "none";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: "absolute",
                          right: "12px",
                          border: 0,
                          background: "none",
                          color: "var(--text-secondary)",
                          cursor: "pointer",
                          display: "grid",
                          placeItems: "center",
                        }}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isBusy}
                  className="auth-animate-field"
                  style={{
                    width: "100%",
                    height: "46px",
                    borderRadius: "12px",
                    background: "var(--gradient-primary)",
                    border: 0,
                    color: "#193940",
                    fontWeight: 700,
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    cursor: isBusy ? "not-allowed" : "pointer",
                    boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!isBusy) e.currentTarget.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <span>{isBusy ? "Authenticating..." : method === "password" ? "Sign In" : "Send One-Time Code"}</span>
                  <ArrowRight size={15} />
                </button>
              </form>

              <div
                className="auth-animate-field"
                style={{ textAlign: "center", marginTop: "22px", fontSize: "13.5px", color: "var(--text-secondary)" }}
              >
                Don't have an account?{" "}
                <Link
                  to="/register"
                  style={{ color: "var(--accent-primary)", fontWeight: 600, textDecoration: "none" }}
                >
                  Sign up
                </Link>
              </div>
            </>
          )}

          {/* STAGE: REGISTER */}
          {stage === "register" && (
            <>
              <div className="auth-animate-field" style={{ marginBottom: "22px" }}>
                <h1 style={{ fontSize: "24px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px", letterSpacing: "-0.02em" }}>
                  Create account
                </h1>
                <p style={{ fontSize: "14px", color: "var(--text-secondary)", margin: 0 }}>
                  Start your journey into compound discipline.
                </p>
              </div>

              <form onSubmit={startSignUp}>
                <div className="auth-animate-field" style={{ marginBottom: "14px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    Full Name
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <User
                      size={16}
                      style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
                    />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
                      autoComplete="name"
                      required
                      maxLength={100}
                      style={{
                        width: "100%",
                        height: "44px",
                        background: "var(--bg-input)",
                        border: "1px solid var(--border-default)",
                        borderRadius: "12px",
                        padding: "0 14px 0 42px",
                        color: "var(--text-heading)",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                  </div>
                </div>

                <div className="auth-animate-field" style={{ marginBottom: "14px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    Username
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <AtSign
                      size={16}
                      style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
                    />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="alexrivera"
                      autoComplete="username"
                      required
                      maxLength={32}
                      style={{
                        width: "100%",
                        height: "44px",
                        background: "var(--bg-input)",
                        border: "1px solid var(--border-default)",
                        borderRadius: "12px",
                        padding: "0 14px 0 42px",
                        color: "var(--text-heading)",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                  </div>
                </div>

                <div className="auth-animate-field" style={{ marginBottom: "14px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    Email Address
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <Mail
                      size={16}
                      style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      autoComplete="email"
                      required
                      style={{
                        width: "100%",
                        height: "44px",
                        background: "var(--bg-input)",
                        border: "1px solid var(--border-default)",
                        borderRadius: "12px",
                        padding: "0 14px 0 42px",
                        color: "var(--text-heading)",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                  </div>
                </div>

                <div className="auth-animate-field" style={{ marginBottom: "14px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    Password
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <Lock
                      size={16}
                      style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      style={{
                        width: "100%",
                        height: "44px",
                        background: "var(--bg-input)",
                        border: "1px solid var(--border-default)",
                        borderRadius: "12px",
                        padding: "0 44px 0 42px",
                        color: "var(--text-heading)",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: "absolute",
                        right: "12px",
                        border: 0,
                        background: "none",
                        color: "var(--text-secondary)",
                        cursor: "pointer",
                      }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="auth-animate-field" style={{ marginBottom: "20px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    Confirm Password
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <Lock
                      size={16}
                      style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      style={{
                        width: "100%",
                        height: "44px",
                        background: "var(--bg-input)",
                        border: "1px solid var(--border-default)",
                        borderRadius: "12px",
                        padding: "0 14px 0 42px",
                        color: "var(--text-heading)",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="auth-animate-field"
                  style={{
                    width: "100%",
                    height: "46px",
                    borderRadius: "12px",
                    background: "var(--gradient-primary)",
                    border: 0,
                    color: "#193940",
                    fontWeight: 700,
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    cursor: isBusy ? "not-allowed" : "pointer",
                    boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
                  }}
                >
                  <span>{isBusy ? "Initializing..." : "Create Account"}</span>
                  <ArrowRight size={15} />
                </button>
              </form>

              <div
                className="auth-animate-field"
                style={{ textAlign: "center", marginTop: "20px", fontSize: "13.5px", color: "var(--text-secondary)" }}
              >
                Already have an account?{" "}
                <Link
                  to="/login"
                  style={{ color: "var(--accent-primary)", fontWeight: 600, textDecoration: "none" }}
                >
                  Sign in
                </Link>
              </div>
            </>
          )}

          {/* STAGE: VERIFY CODE (Email OTP, Sign Up, MFA) */}
          {["signup_verify", "login_verify", "mfa_verify", "reset_verify"].includes(stage) && (
            <>
              <div className="auth-animate-field" style={{ marginBottom: "24px", textAlign: "center" }}>
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "14px",
                    background: "rgba(155, 242, 114, 0.15)",
                    border: "1px solid rgba(155, 242, 114, 0.35)",
                    display: "grid",
                    placeItems: "center",
                    margin: "0 auto 16px",
                  }}
                >
                  <Shield size={22} color="var(--accent-primary)" />
                </div>
                <h1 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                  Verify security code
                </h1>
                <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", margin: 0 }}>
                  Enter the one-time code dispatched to <strong style={{ color: "var(--text-heading)" }}>{email || "your email"}</strong>
                </p>
              </div>

              <form onSubmit={verifyCode}>
                <div className="auth-animate-field" style={{ marginBottom: "20px" }}>
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
                    placeholder="••••••"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    style={{
                      width: "100%",
                      height: "56px",
                      background: "rgba(8, 13, 32, 0.8)",
                      border: "1px solid rgba(155, 242, 114, 0.35)",
                      borderRadius: "14px",
                      color: "var(--accent-primary)",
                      fontFamily: "var(--font-mono, monospace)",
                      fontSize: "24px",
                      fontWeight: 700,
                      textAlign: "center",
                      letterSpacing: "8px",
                      outline: "none",
                      boxShadow: "0 0 20px rgba(155, 242, 114, 0.15)",
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="auth-animate-field"
                  style={{
                    width: "100%",
                    height: "46px",
                    borderRadius: "12px",
                    background: "var(--gradient-primary)",
                    border: 0,
                    color: "#193940",
                    fontWeight: 700,
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    cursor: isBusy ? "not-allowed" : "pointer",
                    boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
                  }}
                >
                  <span>{isBusy ? "Verifying..." : "Confirm & Proceed"}</span>
                  <ArrowRight size={15} />
                </button>

                <div
                  className="auth-animate-field"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "18px" }}
                >
                  <button
                    type="button"
                    disabled={isBusy || resendSeconds > 0}
                    onClick={resendCode}
                    style={{
                      border: 0,
                      background: "none",
                      color: resendSeconds > 0 ? "var(--text-secondary)" : "var(--accent-primary)",
                      fontSize: "12.5px",
                      cursor: resendSeconds > 0 ? "default" : "pointer",
                      padding: 0,
                    }}
                  >
                    {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend code"}
                  </button>

                  <button
                    type="button"
                    onClick={() => goTo(stage === "signup_verify" ? "register" : "login")}
                    style={{
                      border: 0,
                      background: "none",
                      color: "var(--text-secondary)",
                      fontSize: "12.5px",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Change email
                  </button>
                </div>
              </form>
            </>
          )}

          {/* STAGE: FORGOT PASSWORD */}
          {stage === "forgot" && (
            <>
              <div className="auth-animate-field" style={{ marginBottom: "22px" }}>
                <h1 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                  Reset password
                </h1>
                <p style={{ fontSize: "14px", color: "var(--text-secondary)", margin: 0 }}>
                  Enter your email to receive a secure recovery code.
                </p>
              </div>

              <form onSubmit={startPasswordReset}>
                <div className="auth-animate-field" style={{ marginBottom: "20px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    Account Email
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <Mail
                      size={16}
                      style={{ position: "absolute", left: "14px", color: "var(--text-secondary)", pointerEvents: "none" }}
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      required
                      style={{
                        width: "100%",
                        height: "44px",
                        background: "var(--bg-input)",
                        border: "1px solid var(--border-default)",
                        borderRadius: "12px",
                        padding: "0 14px 0 42px",
                        color: "var(--text-heading)",
                        fontSize: "14px",
                        outline: "none",
                      }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="auth-animate-field"
                  style={{
                    width: "100%",
                    height: "46px",
                    borderRadius: "12px",
                    background: "var(--gradient-primary)",
                    border: 0,
                    color: "#193940",
                    fontWeight: 700,
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    cursor: isBusy ? "not-allowed" : "pointer",
                    boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
                  }}
                >
                  <span>{isBusy ? "Sending..." : "Send Reset Code"}</span>
                  <ArrowRight size={15} />
                </button>
              </form>

              <div className="auth-animate-field" style={{ textAlign: "center", marginTop: "20px" }}>
                <button
                  type="button"
                  onClick={() => goTo("login")}
                  style={{
                    border: 0,
                    background: "none",
                    color: "var(--text-secondary)",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  Return to sign in
                </button>
              </div>
            </>
          )}

          {/* STAGE: NEW PASSWORD */}
          {stage === "new_password" && (
            <>
              <div className="auth-animate-field" style={{ marginBottom: "22px" }}>
                <h1 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-heading)", margin: "0 0 6px" }}>
                  Create new password
                </h1>
                <p style={{ fontSize: "14px", color: "var(--text-secondary)", margin: 0 }}>
                  Enter and confirm your new secret key.
                </p>
              </div>

              <form onSubmit={submitNewPassword}>
                <div className="auth-animate-field" style={{ marginBottom: "14px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    New Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                    style={{
                      width: "100%",
                      height: "44px",
                      background: "var(--bg-input)",
                      border: "1px solid var(--border-default)",
                      borderRadius: "12px",
                      padding: "0 14px",
                      color: "var(--text-heading)",
                      fontSize: "14px",
                      outline: "none",
                    }}
                  />
                </div>

                <div className="auth-animate-field" style={{ marginBottom: "20px" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "var(--text-heading)",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: "6px",
                    }}
                  >
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    required
                    minLength={8}
                    style={{
                      width: "100%",
                      height: "44px",
                      background: "var(--bg-input)",
                      border: "1px solid var(--border-default)",
                      borderRadius: "12px",
                      padding: "0 14px",
                      color: "var(--text-heading)",
                      fontSize: "14px",
                      outline: "none",
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="auth-animate-field"
                  style={{
                    width: "100%",
                    height: "46px",
                    borderRadius: "12px",
                    background: "var(--gradient-primary)",
                    border: 0,
                    color: "#193940",
                    fontWeight: 700,
                    fontSize: "14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    cursor: isBusy ? "not-allowed" : "pointer",
                    boxShadow: "0 0 20px rgba(155, 242, 114, 0.35)",
                  }}
                >
                  <span>{isBusy ? "Updating..." : "Save New Password"}</span>
                  <ArrowRight size={15} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
