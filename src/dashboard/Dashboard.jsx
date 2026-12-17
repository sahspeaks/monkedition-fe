// The staff dashboard, at /dashboard. It loads as its own chunk, so customers
// never download it, and the API refuses anyone without a staff role anyway.
import { assets } from "../assets/assets";
import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  AlertTriangle,
  Boxes,
  ChevronDown,
  Megaphone,
  Palette,
  ShieldCheck,
  Store,
  FolderTree,
  Home,
  Images,
  LogOut,
  Mail,
  MessageSquare,
  Menu,
  Package,
  RotateCcw,
  ScrollText,
  Settings as SettingsIcon,
  Shirt,
  Sparkles,
  ShoppingBag,
  Truck,
  Tag,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { useAuth } from "../context/NewAuthContext";
import { admin } from "./api";
import { Spinner } from "./ui";
import Overview from "./pages/Overview";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import QikinkOrders from "./pages/QikinkOrders";
import Products from "./pages/Products";
import ProductEditor from "./pages/ProductEditor";
import Inventory from "./pages/Inventory";
import Categories from "./pages/Categories";
import Sliders from "./pages/Sliders";
import Promotions from "./pages/Promotions";
import People from "./pages/People";
import Returns from "./pages/Returns";
import Reviews from "./pages/Reviews";
import Settings from "./pages/Settings";
import Emails from "./pages/Emails";
import Alerts from "./pages/Alerts";
import AuditLog from "./pages/AuditLog";
import Mockups from "./pages/Mockups";
import ImageTools from "./pages/ImageTools";
import "./dashboard.css";

// The menu: Overview on its own, then groups that open to their pages.
// Every page keeps its own address, so old links and bookmarks still work.
const NAV = [
  { to: "/dashboard", label: "Overview", icon: Home, end: true },
  {
    group: "Sales",
    icon: ShoppingBag,
    items: [
      { to: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
      { to: "/dashboard/returns", label: "Returns", icon: RotateCcw },
      { to: "/dashboard/qikink", label: "Qikink orders", icon: Truck },
    ],
  },
  {
    group: "Catalogue",
    icon: Store,
    items: [
      { to: "/dashboard/products", label: "Products", icon: Package },
      { to: "/dashboard/inventory", label: "Inventory", icon: Boxes },
      { to: "/dashboard/categories", label: "Categories", icon: FolderTree },
    ],
  },
  {
    group: "Creative",
    icon: Palette,
    items: [
      { to: "/studio", label: "Studio", icon: Sparkles },
      { to: "/dashboard/mockups", label: "Mockups", icon: Shirt },
      { to: "/dashboard/image-tools", label: "Image tools", icon: Wand2 },
      { to: "/dashboard/sliders", label: "Home sliders", icon: Images },
    ],
  },
  {
    group: "Marketing",
    icon: Megaphone,
    items: [
      { to: "/dashboard/promotions", label: "Promo codes", icon: Tag },
      { to: "/dashboard/reviews", label: "Reviews", icon: MessageSquare },
      { to: "/dashboard/emails", label: "Emails", icon: Mail },
    ],
  },
  {
    group: "Admin",
    icon: ShieldCheck,
    items: [
      { to: "/dashboard/people", label: "Customers & staff", icon: Users },
      { to: "/dashboard/settings", label: "Cash on delivery", icon: SettingsIcon },
      { to: "/dashboard/alerts", label: "Alerts", icon: AlertTriangle, badge: "alerts" },
      { to: "/dashboard/audit", label: "Activity log", icon: ScrollText },
    ],
  },
];

const OPEN_KEY = "dashboard-open-groups";
const readOpen = () => {
  try {
    return JSON.parse(localStorage.getItem(OPEN_KEY) ?? "[]");
  } catch {
    return [];
  }
};

const isUnder = (pathname, to) => pathname === to || pathname.startsWith(`${to}/`);

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${isActive ? "bg-orange-400 text-black font-medium" : "hover:bg-gray-800 hover:text-white"}`;

const Badge = ({ count }) =>
  count > 0 ? (
    <span className="ml-auto min-w-5 rounded-full bg-red-600 px-1.5 text-center text-xs font-semibold leading-5 text-white" aria-label={`${count} open`}>
      {count}
    </span>
  ) : null;

/** The grouped menu. The current page's group is always open; others open and close on click. */
const DashboardNav = ({ onNavigate }) => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(readOpen);
  const [alertCount, setAlertCount] = useState(0);

  // open alerts, refreshed on every page change so the badge stays current
  useEffect(() => {
    let live = true;
    admin
      .get("/alerts")
      .then((data) => live && setAlertCount(data?.items?.length ?? 0))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [pathname]);

  const toggle = (group) =>
    setOpen((current) => {
      const next = current.includes(group) ? current.filter((g) => g !== group) : [...current, group];
      try {
        localStorage.setItem(OPEN_KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: just don't remember */
      }
      return next;
    });

  const badges = { alerts: alertCount };

  return (
    <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1" aria-label="Dashboard">
      {NAV.map((entry) => {
        if (!entry.group) {
          const { to, label, icon: Icon, end } = entry;
          return (
            <NavLink key={to} to={to} end={end} onClick={onNavigate} className={linkClass}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </NavLink>
          );
        }
        const { group, icon: GroupIcon, items } = entry;
        const current = items.some((item) => isUnder(pathname, item.to));
        const expanded = current || open.includes(group);
        const groupBadge = items.reduce((sum, item) => sum + (item.badge ? badges[item.badge] : 0), 0);
        const listId = `nav-${group.toLowerCase()}`;
        return (
          <div key={group} className="pt-1">
            <button
              type="button"
              onClick={() => toggle(group)}
              aria-expanded={expanded}
              aria-controls={listId}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-gray-800 hover:text-white ${current ? "text-white font-medium" : ""}`}
            >
              <GroupIcon className="h-4 w-4" aria-hidden="true" />
              {group}
              {!expanded && <Badge count={groupBadge} />}
              <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "" : "-rotate-90"} ${!expanded && groupBadge ? "" : "ml-auto"}`} aria-hidden="true" />
            </button>
            {expanded && (
              <div id={listId} className="mt-1 ml-4 pl-2 border-l border-gray-800 space-y-1">
                {items.map(({ to, label, icon: Icon, badge }) => (
                  <NavLink key={to} to={to} onClick={onNavigate} className={linkClass}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                    {badge && <Badge count={badges[badge]} />}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
};

const STAFF_ROLES = ["ADMIN", "OPS"];

const NoAccess = () => (
  <div className="min-h-screen flex items-center justify-center bg-canvas p-6 text-center">
    <div>
      <h1 className="text-xl font-semibold text-gray-900">No dashboard access</h1>
      <p className="mt-2 text-sm text-gray-600">
        This account is not staff. If it was added recently, sign out and sign in again.
      </p>
      <Link to="/" className="mt-4 inline-block text-sm text-orange-700 hover:underline">
        Back to the shop
      </Link>
    </div>
  </div>
);

const Dashboard = () => {
  const { user, isLoading, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  if (isLoading) return <Spinner />;
  if (!user) {
    return <Navigate to={`/login?returnTo=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (!user.roles?.some((role) => STAFF_ROLES.includes(role))) return <NoAccess />;

  return (
    <div className="theme-locked min-h-screen bg-canvas font-inter text-gray-900 md:flex">
      <div className="md:hidden flex items-center justify-between bg-gray-900 text-white px-4 py-3">
        <img src={assets.logoNameLight} alt="Monkedition" className="h-7" />
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <aside
        className={`${menuOpen ? "block" : "hidden"} md:flex md:flex-col md:w-60 md:shrink-0 md:sticky md:top-0 md:h-screen bg-gray-900 text-gray-300`}
      >
        <div className="hidden md:block px-5 py-5">
          <img src={assets.logoNameLight} alt="Monkedition" className="h-9" />
        </div>
        <DashboardNav onNavigate={() => setMenuOpen(false)} />
        <div className="px-3 py-4 border-t border-gray-800 text-sm">
          <p className="px-3 truncate text-gray-400">{user.email}</p>
          <Link to="/" className="block px-3 py-2 hover:text-white">
            View shop
          </Link>
          <button type="button" onClick={logout} className="flex items-center gap-2 px-3 py-2 hover:text-white">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <Routes>
          <Route index element={<Overview />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:orderNumber" element={<OrderDetail />} />
          <Route path="qikink" element={<QikinkOrders />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductEditor />} />
          <Route path="products/:id" element={<ProductEditor />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="categories" element={<Categories />} />
          <Route path="sliders" element={<Sliders />} />
          <Route path="mockups" element={<Mockups />} />
          <Route path="image-tools" element={<ImageTools />} />
          <Route path="promotions" element={<Promotions />} />
          <Route path="returns" element={<Returns />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="settings" element={<Settings />} />
          <Route path="people" element={<People />} />
          <Route path="emails" element={<Emails />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="audit" element={<AuditLog />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default Dashboard;
