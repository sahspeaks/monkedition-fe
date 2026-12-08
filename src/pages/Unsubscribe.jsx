import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import BracketButton from "../components/ui/BracketButton";
import { api } from "../api/client";

const Unsubscribe = () => {
  const [params] = useSearchParams();
  const [status, setStatus] = useState("working");
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    api
      .post("/api/v2/unsubscribe", { email: params.get("email"), token: params.get("token") }, { auth: false })
      .then(() => setStatus("done"))
      .catch(() => setStatus("failed"));
  }, [params]);

  return (
    <div className="px-site flex min-h-[60vh] flex-col justify-center py-section">
      <p className="label text-muted">Email reminders</p>
      <h1 className="mt-2 font-display text-h1 uppercase">
        {status === "working" && "Updating…"}
        {status === "done" && "Unsubscribed"}
        {status === "failed" && "Link not valid"}
      </h1>
      <p className="mt-4 max-w-md text-muted">
        {status === "working" && "Updating your preferences..."}
        {status === "done" && "You will not get cart reminders any more. We will still email you about your orders."}
        {status === "failed" && "This link is not valid. Please contact us and we will sort it out."}
      </p>
      <BracketButton to="/" variant="accent" className="-ml-2 mt-6 self-start">
        Back to the shop
      </BracketButton>
    </div>
  );
};

export default Unsubscribe;
