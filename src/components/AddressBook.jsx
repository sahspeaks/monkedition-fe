import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/NewAuthContext";
import * as auth from "../api/auth";
import { toLocalMobile } from "../utils/phone";

const EMPTY = { fullName: "", phone: "", line1: "", line2: "", landmark: "", city: "", state: "", pincode: "" };

const FIELDS = [
  { name: "fullName", title: "Full name", required: true },
  { name: "phone", title: "Phone", required: true, type: "tel" },
  { name: "line1", title: "Address", required: true },
  { name: "line2", title: "Address line 2" },
  { name: "landmark", title: "Landmark" },
  { name: "city", title: "City", required: true },
  { name: "state", title: "State", required: true },
  { name: "pincode", title: "PIN code", required: true },
];

// The fields the server names when it rejects a form, shown beside the message.
const fieldErrorMessage = (err) => {
  const details = (err.body?.errors ?? [])
    .map(({ path, message }) => (path ? `${path} ${message}` : message))
    .join("; ");
  return details || err.message || "Something went wrong. Please try again.";
};

const AddressBook = () => {
  const { fetchUser } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // null: not editing. { id: null }: adding. { id }: editing that address.
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const refresh = async () => setAddresses(await auth.listAddresses());

  useEffect(() => {
    refresh()
      .catch((err) => setError(fieldErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Runs a change, then reloads the list and the user checkout prefills from.
  const run = async (change) => {
    setBusy(true);
    setError("");
    try {
      await change();
      await refresh();
      await fetchUser();
      return true;
    } catch (err) {
      setError(fieldErrorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const startAdd = () => {
    setForm(EMPTY);
    setEditing({ id: null });
  };

  const startEdit = (address) => {
    setForm({
      ...EMPTY,
      ...Object.fromEntries(Object.keys(EMPTY).map((key) => [key, address[key] ?? ""])),
      phone: toLocalMobile(address.phone),
    });
    setEditing({ id: address.id });
  };

  const save = async (e) => {
    e.preventDefault();
    const body = { ...form, line2: form.line2.trim() || null, landmark: form.landmark.trim() || null };
    const saved = await run(() =>
      editing.id ? auth.updateAddress(editing.id, body) : auth.createAddress(body),
    );
    if (saved) setEditing(null);
  };

  const remove = (address) => {
    if (window.confirm("Delete this address?")) run(() => auth.deleteAddress(address.id));
  };

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl uppercase leading-none">Addresses</h2>
        {!editing && (
          <button
            type="button"
            onClick={startAdd}
            className="inline-flex min-h-tap items-center font-mono text-label uppercase underline hover:text-accent disabled:opacity-50 text-accent"
          >
            Add address
          </button>
        )}
      </div>

      {error && <p role="alert" className="mb-3 font-mono text-label uppercase text-accent">{error}</p>}
      {loading && <Loader2 className="h-5 w-5 animate-spin text-muted" />}
      {!loading && !editing && addresses.length === 0 && (
        <p className="text-sm text-muted">No saved addresses yet.</p>
      )}

      {editing ? (
        <form onSubmit={save} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FIELDS.map(({ name, title, required, type = "text" }) => (
            <label key={name} className="block font-mono text-label uppercase text-muted">
              {title}
              <input
                type={type}
                name={name}
                required={required}
                value={form[name]}
                onChange={(e) => setForm((prev) => ({ ...prev, [name]: e.target.value }))}
                className="mt-1.5 min-h-tap w-full border border-line bg-canvas px-3 font-sans text-base normal-case tracking-normal text-ink focus:border-ink focus:outline-none"
              />
            </label>
          ))}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setEditing(null)}
              className="inline-flex min-h-tap items-center border border-ink px-5 font-mono text-label uppercase transition-colors hover:bg-ink hover:text-paper disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-tap items-center border border-ink bg-ink px-5 font-mono text-label uppercase text-paper transition-colors hover:border-accent hover:bg-accent hover:text-on-accent disabled:opacity-50"
            >
              {busy ? "Saving..." : "Save address"}
            </button>
          </div>
        </form>
      ) : (
        <ul className="space-y-3">
          {addresses.map((address) => (
            <li key={address.id} className="border border-line p-4 text-sm">
              <p className="font-medium">
                {address.fullName}
                {address.isDefault && (
                  <span className="ml-2 rounded-full border border-ink px-2 py-0.5 font-mono text-[0.625rem] uppercase">Default</span>
                )}
              </p>
              <p className="text-muted">
                {[address.line1, address.line2, address.landmark].filter(Boolean).join(", ")}
              </p>
              <p className="text-muted">
                {address.city}, {address.state} - {address.pincode}
              </p>
              <p className="text-muted">Phone: {address.phone}</p>
              <div className="mt-2 flex flex-wrap gap-x-5">
                <button type="button" disabled={busy} onClick={() => startEdit(address)} className="inline-flex min-h-tap items-center font-mono text-label uppercase underline hover:text-accent disabled:opacity-50">
                  Edit
                </button>
                <button type="button" disabled={busy} onClick={() => remove(address)} className="inline-flex min-h-tap items-center font-mono text-label uppercase underline hover:text-accent disabled:opacity-50">
                  Delete
                </button>
                {!address.isDefault && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(() => auth.makeDefaultAddress(address.id))}
                    className="inline-flex min-h-tap items-center font-mono text-label uppercase underline hover:text-accent disabled:opacity-50"
                  >
                    Make default
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default AddressBook;
