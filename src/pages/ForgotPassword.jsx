import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../api/auth";
import BracketButton from "../components/ui/BracketButton";
import { AuthLayout, Field, FormMessage } from "../components/account/AuthUI";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await requestPasswordReset(email.trim());
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <AuthLayout
      title="Reset password"
      intro={status === "sent" ? null : "Enter your email and we'll send you a link to choose a new password."}
    >
      {status === "sent" ? (
        <FormMessage tone="ok">If that email is registered, a reset link is on its way. It expires in 30 minutes.</FormMessage>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field
            id="email"
            type="email"
            label="Email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            error={status === "error" ? "Something went wrong. Please try again." : null}
          />
          <BracketButton type="submit" variant="solid" size="lg" full disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send reset link"}
          </BracketButton>
        </form>
      )}
      <Link to="/login" className="mt-6 inline-flex min-h-tap items-center font-mono text-label uppercase text-muted underline hover:text-accent">
        Back to log in
      </Link>
    </AuthLayout>
  );
};

export default ForgotPassword;
