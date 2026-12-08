import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../api/auth";
import BracketButton from "../components/ui/BracketButton";
import { AuthLayout, Field, FormMessage } from "../components/account/AuthUI";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }
    setError("");
    setStatus("saving");
    try {
      await resetPassword(token, password);
      setStatus("done");
    } catch (err) {
      setStatus("idle");
      setError(err.message || "Could not reset your password. Please try again.");
    }
  };

  return (
    <AuthLayout title="New password">
      {!token && <FormMessage>This link is invalid or has expired.</FormMessage>}
      {token && status === "done" && <FormMessage tone="ok">Your password has been changed. Please log in.</FormMessage>}
      {token && status !== "done" && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field id="password" type="password" label="New password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field
            id="confirm"
            type="password"
            label="Confirm new password"
            required
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={error || null}
          />
          <BracketButton type="submit" variant="solid" size="lg" full disabled={status === "saving"}>
            {status === "saving" ? "Saving…" : "Change password"}
          </BracketButton>
        </form>
      )}
      <Link to="/login" className="mt-6 inline-flex min-h-tap items-center font-mono text-label uppercase text-muted underline hover:text-accent">
        Back to log in
      </Link>
    </AuthLayout>
  );
};

export default ResetPassword;
