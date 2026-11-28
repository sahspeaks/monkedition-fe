// import React, { useState, useEffect } from "react";
// import { useNavigate, Link, useLocation } from "react-router-dom";
// import { useAuth } from "../context/NewAuthContext";
// import { Title } from "../components/Title";
// import { Eye, EyeOff, Loader2 } from "lucide-react";
// import { FcGoogle } from "react-icons/fc";

// export default function Signup() {
//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     password: "",
//     phone: "",
//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [errors, setErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [passwordStrength, setPasswordStrength] = useState({
//     score: 0,
//     feedback: "",
//   });

//   const { signup, googleLogin } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const returnTo = new URLSearchParams(location.search).get("returnTo") || "/";

//   // Debounced password strength checker
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       if (formData.password) {
//         checkPasswordStrength(formData.password);
//       }
//     }, 300);

//     return () => clearTimeout(timer);
//   }, [formData.password]);

//   const checkPasswordStrength = (password) => {
//     let score = 0;
//     let feedback = [];

//     if (password.length >= 8) score += 1;
//     if (/[A-Z]/.test(password)) score += 1;
//     if (/[a-z]/.test(password)) score += 1;
//     if (/[0-9]/.test(password)) score += 1;
//     if (/[^A-Za-z0-9]/.test(password)) score += 1;

//     if (score < 3) feedback.push("Add uppercase, numbers, or symbols");
//     if (password.length < 8) feedback.push("Make it longer");

//     setPasswordStrength({
//       score,
//       feedback: feedback.join(", "),
//     });
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//     // Clear error when user starts typing
//     if (errors[name]) {
//       setErrors((prev) => ({ ...prev, [name]: "" }));
//     }
//   };

//   const validateForm = () => {
//     const newErrors = {};
//     const phoneRegex = /^[\d\s\-+()]+$/;
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//     if (!formData.firstName.trim()) newErrors.firstName = "Required";
//     if (!formData.lastName.trim()) newErrors.lastName = "Required";

//     if (!formData.email.trim()) {
//       newErrors.email = "Required";
//     } else if (!emailRegex.test(formData.email)) {
//       newErrors.email = "Invalid email format";
//     }

//     if (!formData.password) {
//       newErrors.password = "Required";
//     } else if (passwordStrength.score < 3) {
//       newErrors.password = "Password not strong enough";
//     }

//     if (!formData.phone.trim()) {
//       newErrors.phone = "Required";
//     } else if (!phoneRegex.test(formData.phone)) {
//       newErrors.phone = "Invalid phone format";
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleGoogleLogin = async () => {
//     try {
//       googleLogin();
//     } catch (error) {
//       console.error("Google login error:", error);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validateForm() || isSubmitting) return;

//     setIsSubmitting(true);
//     try {
//       await signup(
//         formData.firstName,
//         formData.lastName,
//         formData.email,
//         formData.password,
//         formData.phone
//       );
//       navigate(returnTo, { replace: true });
//     } catch (err) {
//       setErrors({ form: err.message || "Signup failed. Please try again." });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const getPasswordStrengthColor = () => {
//     const { score } = passwordStrength;
//     if (score < 2) return "bg-red-500";
//     if (score < 4) return "bg-yellow-500";
//     return "bg-green-500";
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg">
//         <div className="text-center">
//           <Title text1="SIGN" text2=" UP" />
//           <p className="mt-2 text-sm text-gray-600">
//             Join us to get started with your account
//           </p>
//         </div>

//         <form onSubmit={handleSubmit} className="mt-8 space-y-6">
//           {errors.form && (
//             <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
//               {errors.form}
//             </div>
//           )}

//           <div className="space-y-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <input
//                   name="firstName"
//                   type="text"
//                   value={formData.firstName}
//                   onChange={handleChange}
//                   placeholder="First Name"
//                   className={`appearance-none rounded-lg relative block w-full px-3 py-2 border ${
//                     errors.firstName ? "border-red-500" : "border-gray-300"
//                   } placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-orange-500 focus:border-orange-500`}
//                 />
//                 {errors.firstName && (
//                   <p className="mt-1 text-xs text-red-500">
//                     {errors.firstName}
//                   </p>
//                 )}
//               </div>

//               <div>
//                 <input
//                   name="lastName"
//                   type="text"
//                   value={formData.lastName}
//                   onChange={handleChange}
//                   placeholder="Last Name"
//                   className={`appearance-none rounded-lg relative block w-full px-3 py-2 border ${
//                     errors.lastName ? "border-red-500" : "border-gray-300"
//                   } placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-orange-500 focus:border-orange-500`}
//                 />
//                 {errors.lastName && (
//                   <p className="mt-1 text-xs text-red-500">{errors.lastName}</p>
//                 )}
//               </div>
//             </div>

//             <div>
//               <input
//                 name="email"
//                 type="email"
//                 autoComplete="email"
//                 value={formData.email}
//                 onChange={handleChange}
//                 placeholder="Email address"
//                 className={`appearance-none rounded-lg relative block w-full px-3 py-2 border ${
//                   errors.email ? "border-red-500" : "border-gray-300"
//                 } placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-orange-500 focus:border-orange-500`}
//               />
//               {errors.email && (
//                 <p className="mt-1 text-xs text-red-500">{errors.email}</p>
//               )}
//             </div>

//             <div className="relative">
//               <input
//                 name="password"
//                 type={showPassword ? "text" : "password"}
//                 value={formData.password}
//                 onChange={handleChange}
//                 placeholder="Password"
//                 className={`appearance-none rounded-lg relative block w-full px-3 py-2 border ${
//                   errors.password ? "border-red-500" : "border-gray-300"
//                 } placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-orange-500 focus:border-orange-500`}
//               />
//               <button
//                 type="button"
//                 onClick={() => setShowPassword(!showPassword)}
//                 className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
//               >
//                 {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//               </button>
//               {formData.password && (
//                 <div className="mt-1">
//                   <div className="h-1 w-full bg-gray-200 rounded">
//                     <div
//                       className={`h-1 rounded transition-all ${getPasswordStrengthColor()}`}
//                       style={{
//                         width: `${(passwordStrength.score / 5) * 100}%`,
//                       }}
//                     />
//                   </div>
//                   {passwordStrength.feedback && (
//                     <p className="mt-1 text-xs text-gray-500">
//                       {passwordStrength.feedback}
//                     </p>
//                   )}
//                 </div>
//               )}
//               {errors.password && (
//                 <p className="mt-1 text-xs text-red-500">{errors.password}</p>
//               )}
//             </div>

//             <div>
//               <input
//                 name="phone"
//                 type="tel"
//                 value={formData.phone}
//                 onChange={handleChange}
//                 placeholder="Phone number"
//                 className={`appearance-none rounded-lg relative block w-full px-3 py-2 border ${
//                   errors.phone ? "border-red-500" : "border-gray-300"
//                 } placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-orange-500 focus:border-orange-500`}
//               />
//               {errors.phone && (
//                 <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
//               )}
//             </div>
//           </div>

//           <button
//             type="submit"
//             disabled={isSubmitting}
//             className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-lg text-black bg-orange-400 hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {isSubmitting ? (
//               <Loader2 className="animate-spin" size={20} />
//             ) : (
//               "Create account"
//             )}
//           </button>

//           <div className="text-center text-sm">
//             <Link
//               to="/login"
//               className="text-gray-600 hover:text-orange-800 transition-colors"
//             >
//               Already have an account?{" "}
//               <span className="text-orange-700 hover:text-orange-800">
//                 Sign in
//               </span>
//             </Link>
//           </div>
//         </form>
//         {/* Google Sign-In Button */}
//         <div className="mt-4 flex items-center justify-center gap-2 bg-slate-300 rounded-lg p-2 hover:bg-slate-400">
//           <FcGoogle size={22} />
//           <button onClick={handleGoogleLogin}>Sign up with Google</button>
//         </div>
//       </div>
//     </div>
//   );
// }

// ------------------------------------------------------------------------------------------------------------------

import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/NewAuthContext";
import { GoogleLogin } from "@react-oauth/google";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import BracketButton from "../components/ui/BracketButton";
import { AuthLayout, Field, FormMessage, OrDivider, RevealButton } from "../components/account/AuthUI";

export default function Signup() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    feedback: "",
    checks: {
      length: false,
      uppercase: false,
      lowercase: false,
      number: false,
      special: false,
    }
  });

  const { signup, googleLogin, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = new URLSearchParams(location.search).get("returnTo") || "/";

  // Debounced password strength checker
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.password) {
        checkPasswordStrength(formData.password);
      } else {
        setPasswordStrength({
          score: 0,
          feedback: "",
          checks: {
            length: false,
            uppercase: false,
            lowercase: false,
            number: false,
            special: false,
          }
        });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [formData.password]);

  const checkPasswordStrength = (password) => {
    let score = 0;
    let feedback = [];
    
    const checks = {
      length: password.length >= 10, // the server rejects shorter passwords
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };

    Object.values(checks).forEach(check => {
      if (check) score += 1;
    });

    if (!checks.length) feedback.push("At least 10 characters");
    if (!checks.uppercase) feedback.push("One uppercase letter");
    if (!checks.number) feedback.push("One number");
    if (!checks.special) feedback.push("One special character");

    setPasswordStrength({
      score,
      feedback: feedback.join(", "),
      checks,
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const phoneRegex = /^[\d\s\-+()]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!passwordStrength.checks?.length) {
      newErrors.password = "Password must be at least 10 characters";
    } else if (passwordStrength.score < 3) {
      newErrors.password = "Password must be stronger";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Google's own button returns an ID token, which the server verifies was
  // issued for this site (#42).
  const handleGoogleCredential = async ({ credential }) => {
    try {
      setErrors({});
      await googleLogin(credential);
    } catch (error) {
      setErrors({ form: error.message || "Google signup failed. Please try again." });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm() || isSubmitting) return;

    setIsSubmitting(true);
    setErrors({});
    
    try {
      await signup(
        formData.firstName,
        formData.lastName,
        formData.email,
        formData.password,
        formData.phone
      );
      navigate(returnTo, { replace: true });
    } catch (err) {
      // The server names the field at fault on a validation failure (v2 problem+json).
      const fieldErrors = {};
      for (const { path, message } of err.body?.errors ?? []) {
        if (path && path in formData && !fieldErrors[path]) fieldErrors[path] = message;
      }
      setErrors(
        Object.keys(fieldErrors).length
          ? fieldErrors
          : { form: err.message || "Signup failed. Please try again." },
      );
    } finally {
      setIsSubmitting(false);
    }
  };


  const getPasswordStrengthText = () => {
    const { score } = passwordStrength;
    if (score < 2) return "Weak";
    if (score < 4) return "Medium";
    return "Strong";
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted" aria-label="Loading" />
      </div>
    );
  }

  const strength = [
    ["length", "10+ characters"],
    ["uppercase", "Uppercase letter"],
    ["number", "Number"],
    ["special", "Special character"],
  ];

  return (
    <AuthLayout title="Sign up" intro="Create an account to track orders and save favourites.">
      {errors.form && <FormMessage>{errors.form}</FormMessage>}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="firstName" name="firstName" label="First name" autoComplete="given-name" value={formData.firstName} onChange={handleChange} disabled={isSubmitting} error={errors.firstName} />
          <Field id="lastName" name="lastName" label="Last name" autoComplete="family-name" value={formData.lastName} onChange={handleChange} disabled={isSubmitting} error={errors.lastName} />
        </div>
        <Field id="email" name="email" type="email" label="Email" autoComplete="email" value={formData.email} onChange={handleChange} disabled={isSubmitting} placeholder="you@example.com" error={errors.email} />
        <div>
          <Field
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            label="Password"
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            disabled={isSubmitting}
            error={errors.password}
            trailing={<RevealButton shown={showPassword} onClick={() => setShowPassword(!showPassword)} disabled={isSubmitting} Eye={Eye} EyeOff={EyeOff} />}
          />
          {formData.password && (
            <div className="mt-3">
              <div className="flex items-center gap-3">
                <div className="h-1 flex-1 bg-line">
                  <div
                    className={`h-full transition-all duration-300 ${passwordStrength.score < 4 ? "bg-ink" : "bg-accent"}`}
                    style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                  />
                </div>
                <span className="font-mono text-label uppercase">{getPasswordStrengthText()}</span>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-[0.6875rem] uppercase">
                {strength.map(([key, text]) => (
                  <li key={key} className={passwordStrength.checks[key] ? "text-ink" : "text-muted"}>
                    <span aria-hidden="true">{passwordStrength.checks[key] ? "✓ " : "○ "}</span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Field id="phone" name="phone" type="tel" label="Phone" autoComplete="tel" value={formData.phone} onChange={handleChange} disabled={isSubmitting} placeholder="10-digit mobile number" error={errors.phone} />
        <BracketButton type="submit" variant="solid" size="lg" full disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </BracketButton>
      </form>

      <OrDivider />
      <div className={`flex justify-center ${isSubmitting ? "pointer-events-none opacity-50" : ""}`}>
        <GoogleLogin
          onSuccess={handleGoogleCredential}
          onError={() => setErrors({ form: "Google signup failed. Please try again." })}
          text="signup_with"
          shape="rectangular"
          width="320"
        />
      </div>

      <p className="mt-8 font-mono text-label uppercase text-muted">
        Have an account?{" "}
        <Link to={`/login${location.search}`} className="text-ink underline hover:text-accent" tabIndex={isSubmitting ? -1 : 0}>
          Log in
        </Link>
      </p>
      <p className="mt-3 text-xs text-muted">
        By creating an account you agree to our{" "}
        <Link to="/terms" className="underline hover:text-accent">terms</Link> and{" "}
        <Link to="/privacy" className="underline hover:text-accent">privacy policy</Link>.
      </p>
    </AuthLayout>
  );
}