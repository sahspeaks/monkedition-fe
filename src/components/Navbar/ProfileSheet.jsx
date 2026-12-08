import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, LogOut, Package, UserRound } from "lucide-react";
import { useAuth } from "../../context/NewAuthContext";
import Sheet from "../ui/Sheet";
import BracketButton from "../ui/BracketButton";

const row =
  "flex min-h-[4rem] w-full items-center gap-4 border-b border-line text-left font-mono text-label uppercase text-ink transition-colors hover:text-accent";
const iconClass = "h-5 w-5 shrink-0";

/**
 * The bottom bar's PROFILE: the account, orders and log out when signed in;
 * log in or create an account when not.
 */
export default function ProfileSheet({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const initials = ((user?.firstName?.[0] ?? "") + (user?.lastName?.[0] ?? "")) || "?";

  const logOut = () => {
    logout();
    onClose();
    navigate("/");
  };

  return (
    <Sheet open={open} onClose={onClose} title="Profile">
      {user ? (
        <>
          <div className="flex items-center gap-4">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="h-14 w-14 shrink-0 bg-photo object-cover" />
            ) : (
              <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center bg-ink font-display text-2xl uppercase text-paper">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-2xl uppercase leading-none">{name || "Your account"}</p>
              {user.email && <p className="mt-1 truncate text-sm text-muted">{user.email}</p>}
            </div>
          </div>

          <nav aria-label="Account" className="mt-6 border-t border-line">
            <Link to="/profile" onClick={onClose} className={row}>
              <UserRound className={iconClass} strokeWidth={1.75} aria-hidden="true" />
              <span className="flex-1">Account</span>
              <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
            </Link>
            <Link to="/orders" onClick={onClose} className={row}>
              <Package className={iconClass} strokeWidth={1.75} aria-hidden="true" />
              <span className="flex-1">Orders</span>
              <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
            </Link>
            <button type="button" onClick={logOut} className={`${row} text-muted`}>
              <LogOut className={iconClass} strokeWidth={1.75} aria-hidden="true" />
              <span className="flex-1">Log out</span>
            </button>
          </nav>
        </>
      ) : (
        <div>
          <p className="text-muted">Log in to see your orders, save favourites and check out faster.</p>
          <div className="mt-6 grid gap-2">
            <BracketButton to="/login" onClick={onClose} variant="solid" size="lg" full>
              Log in
            </BracketButton>
            <BracketButton to="/signup" onClick={onClose} variant="dark" size="lg" full>
              Create account
            </BracketButton>
          </div>
        </div>
      )}
    </Sheet>
  );
}
