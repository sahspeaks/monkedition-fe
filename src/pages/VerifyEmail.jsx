import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { verifyEmail } from "../api/auth";
import { useAuth } from "../context/NewAuthContext";
import BracketButton from "../components/ui/BracketButton";
import { AuthLayout, FormMessage } from "../components/account/AuthUI";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState(token ? "checking" : "failed");
  // The token works once, and StrictMode runs effects twice in development.
  const sent = useRef(false);
  const { user, fetchUser } = useAuth();

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    verifyEmail(token)
      .then(() => {
        setStatus("verified");
        if (user) fetchUser().catch(() => {});
      })
      .catch(() => setStatus("failed"));
  }, [token]);

  return (
    <AuthLayout title="Confirm email">
      <FormMessage tone={status === "failed" ? "error" : "ok"}>
        {status === "checking" && "Confirming your email…"}
        {status === "verified" && "Your email is confirmed. Thank you!"}
        {status === "failed" && "This link is invalid or has expired."}
      </FormMessage>
      <BracketButton to="/" variant="accent" className="-ml-2">
        Continue shopping
      </BracketButton>
    </AuthLayout>
  );
};

export default VerifyEmail;
