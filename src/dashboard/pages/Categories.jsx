import { useState } from "react";
import { admin } from "../api";
import ImageDrop from "../ImageDrop";
import { Button, Card, Field, Input, Notice, Page, Select, Spinner, Textarea, useAction, useLoad } from "../ui";

const BLANK = { id: null, name: "", description: "", parentCategory: "", thumbnail: "" };

const BLANK_TYPE = { id: null, name: "", weight: "" };

const ProductTypes = ({ types, onChanged }) => {
  const [form, setForm] = useState(null);
  const { busy, error, run } = useAction();

  const save = (e) => {
    e.preventDefault();
    const body = { name: form.name.trim(), defaultWeightGrams: Number(form.weight) };
    run(async () => {
      if (form.id) await admin.put(`/product-types/${form.id}`, body);
      else await admin.post("/product-types", body);
      setForm(null);
      await onChanged();
    });
  };

  return (
    <Card
      title="Product types"
      className="mt-4"
      actions={<Button onClick={() => setForm(BLANK_TYPE)}>Add type</Button>}
    >
      <Notice>{error}</Notice>
      {form && (
        <form onSubmit={save} className="grid sm:grid-cols-3 gap-3 items-end mb-4">
          <Field label="Name">
            <Input required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Standard weight (grams)">
            <Input type="number" required min="1" step="1" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
          </Field>
          <span className="flex gap-2">
            <Button type="submit" variant="primary" disabled={busy}>Save</Button>
            <Button onClick={() => setForm(null)}>Cancel</Button>
          </span>
        </form>
      )}
      <ul className="divide-y divide-gray-100">
        {types.map((type) => (
          <li key={type.id} className="flex items-center justify-between gap-2 py-2 text-sm">
            <span>
              {type.name}
              <span className="ml-2 text-xs text-gray-500">
                {type.defaultWeightGrams ? `${type.defaultWeightGrams} g` : "No standard weight"}
              </span>
            </span>
            <Button onClick={() => setForm({ id: type.id, name: type.name, weight: String(type.defaultWeightGrams ?? "") })}>Edit</Button>
          </li>
        ))}
      </ul>
    </Card>
  );
};

/** An on/off switch. */
const Switch = ({ on, disabled, label, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={() => onChange(!on)}
    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${on ? "bg-green-600" : "bg-gray-300"}`}
  >
    <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
  </button>
);

const Categories = () => {
  const { data, setData, error, loading, reload } = useLoad(() => admin.get("/categories"), []);
  const [form, setForm] = useState(null);
  const { busy, error: actionError, run } = useAction();
  const items = data?.items ?? [];
  const roots = items.filter((c) => !c.parentId);
  const childrenOf = (id) => items.filter((c) => c.parentId === id);
  const set = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const save = (e) => {
    e.preventDefault();
    const body = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      thumbnail: form.thumbnail || null,
      parentCategory: form.parentCategory || null,
    };
    run(async () => {
      if (form.id) await admin.put(`/categories/${form.id}`, body);
      else await admin.post("/categories", body);
      setForm(null);
      await reload();
    });
  };

  const remove = (category) => {
    if (!window.confirm(`Delete ${category.name}?`)) return;
    run(async () => {
      await admin.delete(`/categories/${category.id}`);
      await reload();
    });
  };

  // "Show in shop": a hidden category takes everything under it, and their products, out of the shop
  const hiddenAbove = (category) => {
    const parent = items.find((c) => c.id === category.parentId);
    return parent ? (parent.hidden ? parent : hiddenAbove(parent)) : null;
  };
  const setShown = (category, shown) =>
    run(async () => {
      setData((d) => ({ ...d, items: d.items.map((c) => (c.id === category.id ? { ...c, hidden: !shown } : c)) }));
      try {
        await admin.patch(`/categories/${category.id}/visibility`, { hidden: !shown });
      } catch (err) {
        await reload();
        throw err;
      }
    });
  const shownCount = roots.filter((c) => !c.hidden).length;

  const edit = (c) =>
    setForm({
      id: c.id,
      name: c.name,
      description: c.description ?? "",
      parentCategory: c.parentId ?? "",
      thumbnail: c.thumbnail ?? "",
    });

  const Row = ({ category, depth }) => {
    const above = hiddenAbove(category);
    const inShop = !category.hidden && !above;
    return (
    <>
      <li className="flex flex-wrap items-center justify-between gap-2 py-2" style={{ paddingLeft: `${depth * 1.5}rem` }}>
        <span className={`text-sm ${inShop ? "" : "text-gray-400"}`}>
          <span className={depth ? "" : "font-medium"}>{category.name}</span>
          <span className="ml-2 text-xs text-gray-500">{category.productCount} products</span>
          {!inShop && (
            <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
              {above ? `Hidden with ${above.name}` : "Hidden from shop"}
            </span>
          )}
        </span>
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-2 pr-2 text-xs text-gray-500">
            Show in shop
            <Switch
              on={!category.hidden}
              disabled={busy || Boolean(above)}
              label={above ? `${category.name} is hidden because ${above.name} is` : `Show ${category.name} in the shop`}
              onChange={(shown) => setShown(category, shown)}
            />
          </span>
          <Button onClick={() => edit(category)}>Edit</Button>
          <Button variant="danger" disabled={busy} onClick={() => remove(category)}>Delete</Button>
        </span>
      </li>
      {childrenOf(category.id).map((child) => <Row key={child.id} category={child} depth={depth + 1} />)}
    </>
    );
  };

  return (
    <Page
      title="Categories"
      subtitle="New categories appear in the shop straight away. Switch off “Show in shop” to hide a category, everything under it and its products; nothing is deleted."
      actions={<Button variant="accent" onClick={() => setForm(BLANK)}>Add category</Button>}
    >
      <Notice>{error || actionError}</Notice>
      {form && (
        <Card title={form.id ? `Edit ${form.name}` : "New category"} className="mb-4">
          <form onSubmit={save} className="grid md:grid-cols-2 gap-4">
            <Field label="Name"><Input required maxLength={100} value={form.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Field label="Parent">
              <Select value={form.parentCategory} onChange={(e) => set("parentCategory", e.target.value)}>
                <option value="">None (top level)</option>
                {items.filter((c) => c.id !== form.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <div className="md:col-span-2">
              <Field label="Description"><Textarea rows={2} maxLength={1000} value={form.description} onChange={(e) => set("description", e.target.value)} /></Field>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-gray-700 mb-2">Thumbnail</p>
              <ImageDrop
                multiple={false}
                images={form.thumbnail ? [form.thumbnail] : []}
                onChange={(images) => set("thumbnail", images[0] ?? "")}
                target={{ scope: "category", name: form.name.trim() }}
                disabledReason={form.name.trim() ? null : "Enter a name first."}
                label="Add image"
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button type="submit" variant="primary" disabled={busy}>Save</Button>
              <Button onClick={() => setForm(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}
      {data && roots.length > 0 && (
        <p className="mb-2 text-sm text-gray-600">
          {shownCount} of {roots.length} top-level categor{roots.length === 1 ? "y" : "ies"} in the shop
        </p>
      )}
      <Card>
        {loading && !data ? <Spinner /> : (
          <ul className="divide-y divide-gray-100">
            {roots.map((category) => <Row key={category.id} category={category} depth={0} />)}
          </ul>
        )}
      </Card>
      <ProductTypes types={data?.productTypes ?? []} onChanged={reload} />
    </Page>
  );
};

export default Categories;
