import { Slide, ToastContainer } from "react-toastify";
import { AlertTriangle, Check, Info, X } from "lucide-react";
import useMediaQuery from "../../hooks/useMediaQuery";

const ICONS = {
  success: Check,
  error: X,
  warning: AlertTriangle,
  info: Info,
  default: Info,
};

/** The icon on the left of a toast, by type. */
function ToastIcon({ type }) {
  const Icon = ICONS[type] ?? Info;
  return <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />;
}

function CloseButton({ closeToast }) {
  return (
    <button
      type="button"
      onClick={closeToast}
      aria-label="Dismiss"
      className="-mr-1 grid h-8 w-8 shrink-0 place-items-center self-center text-muted transition-colors hover:text-ink"
    >
      <X className="h-4 w-4" strokeWidth={1.75} />
    </button>
  );
}

/**
 * The one place toasts appear in the shop. Every `toast.success()` /
 * `toast.error()` / `toast.warn()` / `toast.info()` call uses it, so there is
 * no ToastContainer on individual pages. The look lives in src/index.css
 * (`.shop-toasts`) and follows the light and dark themes.
 * Phones and tablets: bottom centre, above the bottom navigation.
 * Desktop: bottom right.
 */
export default function ShopToaster() {
  const desktop = useMediaQuery("(min-width: 1024px)");
  return (
    <ToastContainer
      className="shop-toasts"
      position={desktop ? "bottom-right" : "bottom-center"}
      autoClose={3500}
      newestOnTop
      closeOnClick
      pauseOnHover
      pauseOnFocusLoss
      draggable
      limit={3}
      transition={Slide}
      icon={({ type }) => <ToastIcon type={type} />}
      closeButton={CloseButton}
    />
  );
}
