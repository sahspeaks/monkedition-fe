import { useState } from "react";
import { useAuth } from "../context/NewAuthContext";
import { changePassword, logoutEverywhere, resendVerificationEmail } from "../api/auth";

const passwordMessage = (err) =>
  err.body?.errors?.[0]?.path === "currentPassword"
    ? "Your current password is incorrect."
    : err.message || "Could not change your password. Please try again.";

const AccountSecurity = () => {
  const { user, logout } = useAuth();
  const [resendStatus, setResendStatus] = useState("idle");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const resend = async () => {
    setResendStatus("sending");
    try {
      await resendVerificationEmail();
      setResendStatus("sent");
    } catch {
      setResendStatus("failed");
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword !== confirm) {
      setError("The new passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await changePassword(currentPassword, newPassword);
      setDone("Your password has been changed. Please sign in again.");
      setTimeout(() => logout(), 2000);
    } catch (err) {
      setError(passwordMessage(err));
      setBusy(false);
    }
  };

  const signOutEverywhere = async () => {
    if (!window.confirm("Sign out on all your devices, including this one?")) return;
    setBusy(true);
    setError("");
    try {
      await logoutEverywhere();
      logout();
    } catch (err) {
      setError(err.message || "Could not sign you out. Please try again.");
      setBusy(false);
    }
  };

  return (
    <section className="space-y-6">
      <h2 className="font-display text-2xl uppercase leading-none">Security</h2>

      {user?.emailVerified === false && (
        <div className="border border-ink p-4 text-sm">
          <p>Your email address is not verified yet.</p>
          {resendStatus === "sent" ? (
            <p className="mt-1 text-muted">A new link is on its way to {user.email}.</p>
          ) : (
            <button
              type="button"
              disabled={resendStatus === "sending"}
              onClick={resend}
              className="mt-1 inline-flex min-h-tap items-center font-mono text-label uppercase underline hover:text-accent disabled:opacity-50"
            >
              {resendStatus === "sending" ? "Sending..." : "Send a new verification link"}
            </button>
          )}
          {resendStatus === "failed" && (
            <p className="mt-1 text-accent">Could not send the link. Please try again later.</p>
          )}
        </div>
      )}

      {error && <p role="alert" className="font-mono text-label uppercase text-accent">{error}</p>}
      {done && <p role="status" className="font-mono text-label uppercase">{done}</p>}

      {user?.hasPassword && (
        <form onSubmit={submitPassword} className="space-y-3">
          <p className="label">Change password</p>
          {[
            ["Current password", currentPassword, setCurrentPassword, "current-password"],
            ["New password", newPassword, setNewPassword, "new-password"],
            ["Confirm new password", confirm, setConfirm, "new-password"],
          ].map(([title, value, setValue, autoComplete]) => (
            <label key={title} className="block font-mono text-label uppercase text-muted">
              {title}
              <input
                type="password"
                required
                autoComplete={autoComplete}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="mt-1.5 min-h-tap w-full border border-line bg-canvas px-3 font-sans text-base normal-case tracking-normal text-ink focus:border-ink focus:outline-none"
              />
            </label>
          ))}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-tap items-center border border-ink bg-ink px-5 font-mono text-label uppercase text-paper transition-colors hover:border-accent hover:bg-accent hover:text-on-accent disabled:opacity-50"
          >
            Change password
          </button>
        </form>
      )}

      <div>
        <p className="label">Other devices</p>
        <button
          type="button"
          disabled={busy}
          onClick={signOutEverywhere}
          className="mt-2 inline-flex min-h-tap items-center border border-ink px-5 font-mono text-label uppercase transition-colors hover:bg-ink hover:text-paper disabled:opacity-50"
        >
          Sign out everywhere
        </button>
      </div>
    </section>
  );
};

export default AccountSecurity;
