"use client";

import { useCallback, useEffect, useState } from "react";
import { startAuthentication, startRegistration, browserSupportsWebAuthn } from "@simplewebauthn/browser";
import { Lockup, GoldDivider } from "@/components/Brand";
import { SITE } from "@/lib/site";

type Product = {
  id: number;
  slug: string;
  name: string;
  categoryId: number;
  categoryName?: string;
  categorySlug?: string;
  price: number;
  material: string;
  colors: string[];
  sizes: string[];
  description: string;
  image: string;
  stock: number;
  lowStockThreshold: number;
  active: boolean;
  featured: boolean;
  availability?: string;
};

type Stats = {
  totalProducts: number;
  activeProducts: number;
  availableProducts: number;
  totalEnquiries: number;
  newEnquiries: number;
  lowStock: { id: number; name: string; stock: number; threshold: number }[];
  lastPiece: { id: number; name: string; stock: number }[];
  outOfStock: { id: number; name: string; stock: number }[];
  recentMovements: {
    id: number;
    productName: string | null;
    delta: number;
    quantityAfter: number;
    reason: string;
    note: string;
    createdAt: string;
  }[];
};

const TABS = [
  { key: "overview", label: "Business overview" },
  { key: "products", label: "Products" },
  { key: "inventory", label: "Inventory" },
  { key: "enquiries", label: "Enquiries" },
  { key: "ai", label: "AI & knowledge" },
  { key: "settings", label: "Settings" },
] as const;

const emptyDraft = {
  id: 0,
  name: "",
  categorySlug: "",
  price: 0,
  material: "",
  colors: "",
  sizes: "",
  description: "",
  image: "",
  stock: 0,
  lowStockThreshold: 2,
  active: true,
  featured: false,
};

export default function AdminApp() {
  const [phase, setPhase] = useState<"loading" | "gate" | "app">("loading");
  const [hasPasskey, setHasPasskey] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("overview");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [geminiConfigured, setGeminiConfigured] = useState(false);

  async function api(path: string, init?: RequestInit) {
    const res = await fetch(path, {
      ...init,
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
    return data;
  }

  const loadStats = useCallback(async () => {
    try {
      const data = await api("/api/admin/data/stats");
      setStats(data.stats);
      setGeminiConfigured(Boolean(data.geminiConfigured));
    } catch {
      /* dashboard still renders */
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const data = await api("/api/admin/auth/session");
        setHasPasskey(Boolean(data.passkeyRegistered));
        setPhase(data.authenticated ? "app" : "gate");
        if (data.authenticated) loadStats();
      } catch {
        setPhase("gate");
      }
    })();
  }, [loadStats]);

  async function registerPasskey() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (!browserSupportsWebAuthn()) throw new Error("This browser does not support passkeys.");
      const opts = await api("/api/admin/auth/register-options", { method: "POST", body: "{}" });
      const response = await startRegistration({ optionsJSON: opts.options });
      await api("/api/admin/auth/register", {
        method: "POST",
        body: JSON.stringify({ response, challenge: opts.options.challenge }),
      });
      setMessage("Passkey registered on this device. You are now signed in.");
      setHasPasskey(true);
      setPhase("app");
      loadStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Passkey registration failed.");
    } finally {
      setBusy(false);
    }
  }

  async function loginPasskey() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const opts = await api("/api/admin/auth/login-options", { method: "POST", body: "{}" });
      const response = await startAuthentication({ optionsJSON: opts.options });
      await api("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ response, challenge: opts.options.challenge }),
      });
      setMessage("Signed in.");
      setPhase("app");
      loadStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Passkey sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await api("/api/admin/auth/logout", { method: "POST", body: "{}" }).catch(() => null);
    setPhase("gate");
    setMessage("Signed out.");
  }

  if (phase === "loading") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-[520px] items-center justify-center px-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-taupe-light">Checking administrator session…</p>
      </div>
    );
  }

  if (phase === "gate") {
    return (
      <div className="mx-auto max-w-[560px] px-5 py-24">
        <div className="border border-[color:var(--color-rule)] bg-satin/50 p-10">
          <Lockup size={52} wordmarkClass="text-[20px]" divider />
          <p className="eyebrow mt-8">Secure administration</p>
          <h1 className="mt-4 font-display text-[34px] leading-tight text-ink">
            {hasPasskey ? "Sign in with your passkey" : "Register the administrator passkey"}
          </h1>
          <p className="mt-5 text-[13.5px] leading-[1.85]">
            {hasPasskey
              ? "Use the passkey registered on this device — a fingerprint, face scan or device unlock. No password is stored anywhere."
              : "Set up the first passkey from this device. The passkey is created by your browser and stored in your device's secure authenticator; ZVPRODUCTS never receives or stores the private key."}
          </p>

          {!browserSupportsWebAuthn() ? (
            <p className="mt-6 border-l-2 border-lacquer bg-lacquer/5 px-4 py-3 text-[12.5px] text-lacquer">
              This browser does not support WebAuthn passkeys. Open the page in a current version of
              Chrome, Safari, Edge or Firefox on a device with a screen lock.
            </p>
          ) : (
            <button
              onClick={hasPasskey ? loginPasskey : registerPasskey}
              disabled={busy}
              className="btn btn-solid mt-8 w-full"
            >
              {busy ? "Waiting for your device…" : hasPasskey ? "Sign in with passkey" : "Create passkey"}
            </button>
          )}

          {error ? (
            <p role="alert" className="mt-5 border-l-2 border-lacquer bg-lacquer/5 px-4 py-3 text-[12.5px] text-lacquer">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="mt-5 border-l-2 border-gold bg-[rgba(168,130,60,0.08)] px-4 py-3 text-[12.5px] text-gold-dark">
              {message}
            </p>
          ) : null}

          <div className="mt-10 border-t border-[color:var(--color-rule)] pt-6">
            <p className="eyebrow">Recovery procedure</p>
            <p className="mt-3 text-[12px] leading-[1.8] text-taupe-light">
              If the device holding the passkey is lost, the business owner restores access from the
              deployment console: delete the stored credential row from the <code>webauthn_credentials</code>{" "}
              table in the business database, then register a new passkey from the dashboard on this
              page. Keep a second passkey registered on a second device to avoid any interruption.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-5 pb-24 pt-12 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-[color:var(--color-rule)] pb-8">
        <div>
          <Lockup size={44} wordmarkClass="text-[18px]" />
          <p className="eyebrow mt-4">Administrator dashboard</p>
          <h1 className="mt-2 font-display text-[34px] leading-tight text-ink">Business control</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 border border-gold/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2f6b45]" /> Passkey session active
          </span>
          <button onClick={signOut} className="btn btn-ghost h-[40px] px-4 text-[10px]">
            Sign out
          </button>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-1 border-b border-[color:var(--color-rule)]">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px border-b-2 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
              tab === t.key
                ? "border-gold text-ink"
                : "border-transparent text-taupe-light hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {message ? (
        <p className="mt-6 border-l-2 border-gold bg-[rgba(168,130,60,0.08)] px-4 py-3 text-[12.5px] text-gold-dark">
          {message}
        </p>
      ) : null}

      <div className="mt-10">
        {tab === "overview" ? <Overview stats={stats} onRefresh={loadStats} /> : null}
        {tab === "products" ? <ProductsPanel api={api} notify={setMessage} /> : null}
        {tab === "inventory" ? <InventoryPanel api={api} notify={setMessage} onStats={loadStats} /> : null}
        {tab === "enquiries" ? <EnquiriesPanel api={api} notify={setMessage} /> : null}
        {tab === "ai" ? <AiPanel api={api} notify={setMessage} configured={geminiConfigured} /> : null}
        {tab === "settings" ? <SettingsPanel api={api} notify={setMessage} /> : null}
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "" }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className="border-l border-[color:var(--color-rule)] pl-5">
      <p className="eyebrow">{label}</p>
      <p className={`tnum mt-3 font-display text-[32px] leading-none ${tone || "text-ink"}`}>{value}</p>
    </div>
  );
}

function Overview({ stats, onRefresh }: { stats: Stats | null; onRefresh: () => void }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-y-8 lg:grid-cols-5">
        <Stat label="Total products" value={stats?.totalProducts ?? "—"} />
        <Stat label="Available" value={stats?.availableProducts ?? "—"} />
        <Stat label="Low stock" value={stats?.lowStock.length ?? "—"} tone="text-gold-dark" />
        <Stat label="Out of stock" value={stats?.outOfStock.length ?? "—"} tone="text-lacquer" />
        <Stat label="Enquiries" value={stats?.totalEnquiries ?? "—"} />
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        <div className="border border-lacquer/30 bg-lacquer/5 p-6">
          <p className="eyebrow text-lacquer">Last piece alerts</p>
          {stats?.lastPiece.length ? (
            <ul className="mt-4 space-y-2 text-[13px]">
              {stats.lastPiece.map((p) => (
                <li key={p.id} className="flex justify-between gap-4 border-b border-lacquer/15 pb-2">
                  <span>{p.name}</span>
                  <span className="tnum text-lacquer">1 left</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[12.5px] text-taupe-light">No product is down to its last piece.</p>
          )}
        </div>

        <div className="border border-gold/35 bg-[rgba(168,130,60,0.08)] p-6">
          <p className="eyebrow">Low stock alerts</p>
          {stats?.lowStock.length ? (
            <ul className="mt-4 space-y-2 text-[13px]">
              {stats.lowStock.map((p) => (
                <li key={p.id} className="flex justify-between gap-4 border-b border-gold/20 pb-2">
                  <span>{p.name}</span>
                  <span className="tnum text-gold-dark">
                    {p.stock} / {p.threshold}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[12.5px] text-taupe-light">Nothing is below its low-stock threshold.</p>
          )}
        </div>

        <div className="border border-[color:var(--color-rule)] bg-satin/50 p-6">
          <p className="eyebrow">Out of stock</p>
          {stats?.outOfStock.length ? (
            <ul className="mt-4 space-y-2 text-[13px]">
              {stats.outOfStock.map((p) => (
                <li key={p.id} className="flex justify-between gap-4 border-b border-[color:var(--color-rule)] pb-2">
                  <span>{p.name}</span>
                  <span className="tnum text-taupe-light">unavailable</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[12.5px] text-taupe-light">Every listed product has stock recorded.</p>
          )}
        </div>
      </div>

      <div className="mt-12">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Recent inventory changes</p>
          <button onClick={onRefresh} className="btn btn-ghost h-[36px] px-4 text-[10px]">
            Refresh
          </button>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-[12.5px]">
            <thead>
              <tr className="border-b border-[color:var(--color-rule)] text-left text-[10px] uppercase tracking-[0.18em] text-taupe-light">
                <th className="py-3">Product</th>
                <th className="py-3">Change</th>
                <th className="py-3">Quantity after</th>
                <th className="py-3">Reason</th>
                <th className="py-3">When</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.recentMovements ?? []).map((m) => (
                <tr key={m.id} className="border-b border-[color:var(--color-rule)]">
                  <td className="py-3 text-ink">{m.productName ?? "—"}</td>
                  <td className={`tnum py-3 ${m.delta >= 0 ? "text-[#2f6b45]" : "text-lacquer"}`}>
                    {m.delta >= 0 ? `+${m.delta}` : m.delta}
                  </td>
                  <td className="tnum py-3">{m.quantityAfter}</td>
                  <td className="py-3 text-taupe-light">{m.reason}</td>
                  <td className="tnum py-3 text-taupe-light">
                    {new Date(m.createdAt).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
              {!stats?.recentMovements.length ? (
                <tr>
                  <td colSpan={5} className="py-6 text-taupe-light">
                    No inventory changes recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ProductsPanel({
  api,
  notify,
}: {
  api: (path: string, init?: RequestInit) => Promise<any>;
  notify: (m: string) => void;
}) {
  const [items, setItems] = useState<Product[]>([]);
  const [draft, setDraft] = useState<any>(emptyDraft);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const data = await api("/api/admin/data/products");
    setItems(data.products ?? []);
  }, [api]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  function edit(p: Product) {
    setDraft({
      id: p.id,
      name: p.name,
      categorySlug: p.categorySlug ?? "",
      price: p.price,
      material: p.material,
      colors: (p.colors ?? []).join(", "),
      sizes: (p.sizes ?? []).join(", "),
      description: p.description,
      image: p.image,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      active: p.active,
      featured: p.featured,
    });
    setError("");
  }

  async function save() {
    setError("");
    try {
      const payload = {
        ...draft,
        price: Number(draft.price) || 0,
        stock: Number(draft.stock) || 0,
        lowStockThreshold: Number(draft.lowStockThreshold) || 2,
      };
      if (draft.id) {
        await api(`/api/admin/data/products/${draft.id}`, { method: "PATCH", body: JSON.stringify(payload) });
        notify(`Updated "${draft.name}".`);
      } else {
        await api("/api/admin/data/products", { method: "POST", body: JSON.stringify(payload) });
        notify(`Added "${draft.name}" to the live catalogue.`);
      }
      setDraft(emptyDraft);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the product.");
    }
  }

  async function remove() {
    if (!draft.id) return;
    if (!window.confirm(`Delete "${draft.name}" permanently?`)) return;
    await api(`/api/admin/data/products/${draft.id}`, { method: "DELETE" });
    notify(`Deleted "${draft.name}".`);
    setDraft(emptyDraft);
    load();
  }

  async function upload(file: File) {
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/data/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Upload failed.");
      setDraft((d: any) => ({ ...d, image: data.url }));
      notify("Photograph uploaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  const field = (key: string, label: string, type = "text") => (
    <div>
      <label className="label">{label}</label>
      <input
        type={type}
        className="field mt-2"
        value={draft[key]}
        onChange={(e) => setDraft((d: any) => ({ ...d, [key]: e.target.value }))}
      />
    </div>
  );

  return (
    <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
      <div>
        <div className="flex items-center justify-between">
          <p className="eyebrow">Live catalogue · {items.length} products</p>
          <button onClick={() => setDraft(emptyDraft)} className="btn btn-ghost h-[36px] px-4 text-[10px]">
            + New product
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] text-[12.5px]">
            <thead>
              <tr className="border-b border-[color:var(--color-rule)] text-left text-[10px] uppercase tracking-[0.18em] text-taupe-light">
                <th className="py-3">Product</th>
                <th className="py-3">Category</th>
                <th className="py-3">Price</th>
                <th className="py-3">Stock</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => edit(p)}
                  className={`ledger-row cursor-pointer border-b border-[color:var(--color-rule)] hover:bg-[rgba(168,130,60,0.07)] ${
                    draft.id === p.id ? "bg-[rgba(168,130,60,0.1)]" : ""
                  }`}
                >
                  <td className="py-3 text-ink">{p.name}</td>
                  <td className="py-3 text-taupe-light">{p.categoryName}</td>
                  <td className="tnum py-3">₹{p.price.toLocaleString("en-IN")}</td>
                  <td className="tnum py-3">{p.stock}</td>
                  <td className="py-3">
                    <span className={p.active ? "text-[#2f6b45]" : "text-taupe-light"}>
                      {p.active ? (p.availability ?? "Active") : "Deactivated"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border border-[color:var(--color-rule)] bg-satin/40 p-7">
        <p className="eyebrow">{draft.id ? "Edit product" : "Add product"}</p>
        <div className="mt-6 space-y-5">
          {field("name", "Product name")}
          <div>
            <label className="label">Category</label>
            <select
              className="field mt-2"
              value={draft.categorySlug}
              onChange={(e) => setDraft((d: any) => ({ ...d, categorySlug: e.target.value }))}
            >
              <option value="">Select a category</option>
              {[...new Set(items.map((i) => i.categorySlug))].map((slug) => (
                <option key={String(slug)} value={String(slug)}>
                  {items.find((i) => i.categorySlug === slug)?.categoryName ?? slug}
                </option>
              ))}
            </select>
          </div>
          {field("price", "Price (INR)", "number")}
          {field("material", "Material information")}
          {field("colors", "Colours (comma separated)")}
          {field("sizes", "Sizes (comma separated)")}
          <div>
            <label className="label">Description</label>
            <textarea
              className="field mt-2 min-h-[110px] resize-y"
              value={draft.description}
              onChange={(e) => setDraft((d: any) => ({ ...d, description: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Product photograph</label>
            <div className="mt-2 flex items-center gap-3">
              <input
                className="field"
                value={draft.image}
                placeholder="/images/p-necklace.jpg"
                onChange={(e) => setDraft((d: any) => ({ ...d, image: e.target.value }))}
              />
            </div>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="mt-3 block w-full text-[11px] text-taupe-light"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
              }}
            />
            {uploading ? <p className="mt-2 text-[11px] text-gold-dark">Uploading…</p> : null}
            {draft.image ? (
              <img src={draft.image} alt="Preview" className="mt-3 h-32 w-32 object-cover" />
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-4">
            {field("stock", "Stock quantity", "number")}
            {field("lowStockThreshold", "Low-stock threshold", "number")}
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex items-center gap-2 text-[12px] text-ink">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) => setDraft((d: any) => ({ ...d, active: e.target.checked }))}
                className="h-3.5 w-3.5 accent-[#A8823C]"
              />
              Active (visible to customers)
            </label>
            <label className="flex items-center gap-2 text-[12px] text-ink">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(e) => setDraft((d: any) => ({ ...d, featured: e.target.checked }))}
                className="h-3.5 w-3.5 accent-[#A8823C]"
              />
              Featured on the home page
            </label>
          </div>

          {error ? (
            <p role="alert" className="border-l-2 border-lacquer bg-lacquer/5 px-4 py-3 text-[12px] text-lacquer">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={save} className="btn btn-solid">
              {draft.id ? "Save changes" : "Add to catalogue"}
            </button>
            {draft.id ? (
              <button onClick={remove} className="btn btn-ghost text-lacquer">
                Delete
              </button>
            ) : null}
          </div>
          <p className="text-[11px] leading-relaxed text-taupe-light">
            Changes are published immediately — the website and the AI jewellery expert both read
            this record directly.
          </p>
        </div>
      </div>
    </div>
  );
}

function InventoryPanel({
  api,
  notify,
  onStats,
}: {
  api: (path: string, init?: RequestInit) => Promise<any>;
  notify: (m: string) => void;
  onStats: () => void;
}) {
  const [items, setItems] = useState<Product[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [form, setForm] = useState({ productId: 0, mode: "add", quantity: 1, reason: "restock", note: "" });
  const [alerts, setAlerts] = useState<string[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [p, m] = await Promise.all([api("/api/admin/data/products"), api("/api/admin/data/movements")]);
    setItems(p.products ?? []);
    setMovements(m.movements ?? []);
    if (!form.productId && p.products?.length) {
      setForm((f) => ({ ...f, productId: p.products[0].id }));
    }
  }, [api, form.productId]);

  useEffect(() => {
    load().catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit() {
    setError("");
    try {
      const data = await api("/api/admin/data/inventory", {
        method: "POST",
        body: JSON.stringify({
          productId: form.productId,
          mode: form.mode,
          delta: form.mode === "set" ? 0 : form.mode === "remove" ? -Math.abs(form.quantity) : Math.abs(form.quantity),
          quantity: form.quantity,
          reason: form.reason,
          note: form.note,
        }),
      });
      setAlerts(data.alerts ?? []);
      notify(`Stock updated (${data.delta >= 0 ? "+" : ""}${data.delta}).`);
      setForm((f) => ({ ...f, note: "" }));
      load();
      onStats();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Stock update failed.");
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="border border-[color:var(--color-rule)] bg-satin/40 p-7">
        <p className="eyebrow">Update stock</p>
        <div className="mt-6 space-y-5">
          <div>
            <label className="label">Product</label>
            <select
              className="field mt-2"
              value={form.productId}
              onChange={(e) => setForm((f) => ({ ...f, productId: Number(e.target.value) }))}
            >
              {items.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.stock} in stock
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Operation</label>
            <select
              className="field mt-2"
              value={form.mode}
              onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}
            >
              <option value="add">Add stock (restock)</option>
              <option value="remove">Remove stock</option>
              <option value="set">Set exact quantity</option>
            </select>
          </div>
          <div>
            <label className="label">Quantity</label>
            <input
              type="number"
              min={0}
              className="field tnum mt-2"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
            />
          </div>
          <div>
            <label className="label">Reason</label>
            <select
              className="field mt-2"
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
            >
              <option value="restock">Restock</option>
              <option value="sale">Sale</option>
              <option value="return">Return</option>
              <option value="damage">Damage / write-off</option>
              <option value="correction">Stock correction</option>
            </select>
          </div>
          <div>
            <label className="label">Note</label>
            <input
              className="field mt-2"
              value={form.note}
              placeholder="Optional note for the history"
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            />
          </div>

          {error ? (
            <p role="alert" className="border-l-2 border-lacquer bg-lacquer/5 px-4 py-3 text-[12px] text-lacquer">
              {error}
            </p>
          ) : null}

          <button onClick={submit} className="btn btn-solid w-full">
            Apply inventory update
          </button>
          <p className="text-[11px] leading-relaxed text-taupe-light">
            Out-of-stock status is applied automatically when a quantity reaches zero, and the
            product is marked available again the moment it is restocked.
          </p>
        </div>

        {alerts.length ? (
          <div className="mt-7 space-y-2">
            {alerts.map((a) => (
              <p
                key={a}
                className="border-l-2 border-lacquer bg-lacquer/5 px-4 py-2.5 text-[11.5px] text-lacquer"
              >
                {a}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <p className="eyebrow">Inventory history</p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[560px] text-[12.5px]">
            <thead>
              <tr className="border-b border-[color:var(--color-rule)] text-left text-[10px] uppercase tracking-[0.18em] text-taupe-light">
                <th className="py-3">When</th>
                <th className="py-3">Product</th>
                <th className="py-3">Change</th>
                <th className="py-3">After</th>
                <th className="py-3">Reason / note</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id} className="border-b border-[color:var(--color-rule)]">
                  <td className="tnum py-3 text-taupe-light">{new Date(m.createdAt).toLocaleString("en-IN")}</td>
                  <td className="py-3 text-ink">{m.productName ?? "—"}</td>
                  <td className={`tnum py-3 ${m.delta >= 0 ? "text-[#2f6b45]" : "text-lacquer"}`}>
                    {m.delta >= 0 ? `+${m.delta}` : m.delta}
                  </td>
                  <td className="tnum py-3">{m.quantityAfter}</td>
                  <td className="py-3 text-taupe-light">
                    {m.reason}
                    {m.note ? ` — ${m.note}` : ""}
                  </td>
                </tr>
              ))}
              {!movements.length ? (
                <tr>
                  <td colSpan={5} className="py-6 text-taupe-light">
                    No inventory changes recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EnquiriesPanel({
  api,
  notify,
}: {
  api: (path: string, init?: RequestInit) => Promise<any>;
  notify: (m: string) => void;
}) {
  const [rows, setRows] = useState<any[]>([]);

  const load = useCallback(async () => {
    const data = await api("/api/admin/data/enquiries");
    setRows(data.enquiries ?? []);
  }, [api]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  async function setStatus(id: number, status: string) {
    await api(`/api/admin/data/enquiries/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    notify("Enquiry status updated.");
    load();
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this enquiry permanently?")) return;
    await api(`/api/admin/data/enquiries/${id}`, { method: "DELETE" });
    notify("Enquiry deleted.");
    load();
  }

  return (
    <div>
      <p className="eyebrow">Customer enquiries · {rows.length} records</p>
      <p className="mt-3 max-w-[70ch] text-[12.5px] leading-[1.8] text-taupe-light">
        Customer information is visible only to the authenticated administrator and is never
        published on the website.
      </p>

      <div className="mt-6 space-y-4">
        {rows.map((e) => (
          <article key={e.id} className="border border-[color:var(--color-rule)] bg-satin/40 p-6">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <p className="font-display text-[22px] leading-tight text-ink">{e.name}</p>
                <p className="tnum mt-2 text-[12.5px]">
                  <a href={`tel:${e.phone}`} className="text-ink hover:text-gold-dark">
                    {e.phone}
                  </a>
                  {e.email ? (
                    <>
                      {" · "}
                      <a href={`mailto:${e.email}`} className="text-ink hover:text-gold-dark">
                        {e.email}
                      </a>
                    </>
                  ) : null}
                </p>
                {e.productName ? <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-gold-dark">Re: {e.productName}</p> : null}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={e.status}
                  onChange={(ev) => setStatus(e.id, ev.target.value)}
                  className="border border-[color:var(--color-rule)] bg-paper px-3 py-2 text-[11px] uppercase tracking-[0.12em]"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
                <button onClick={() => remove(e.id)} className="btn btn-ghost h-[34px] px-3 text-[9.5px] text-lacquer">
                  Delete
                </button>
              </div>
            </div>
            <p className="mt-4 max-w-[80ch] text-[13px] leading-[1.8]">{e.message}</p>
            <p className="tnum mt-3 text-[11px] text-taupe-light">
              Received {new Date(e.createdAt).toLocaleString("en-IN")} · reference #
              {String(e.id).padStart(4, "0")}
            </p>
          </article>
        ))}
        {!rows.length ? (
          <p className="border border-dashed border-[color:var(--color-rule)] p-10 text-center text-[13px] text-taupe-light">
            No enquiries yet. Customer enquiries from the contact page appear here immediately.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function AiPanel({
  api,
  notify,
  configured,
}: {
  api: (path: string, init?: RequestInit) => Promise<any>;
  notify: (m: string) => void;
  configured: boolean;
}) {
  const [articles, setArticles] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [draft, setDraft] = useState({
    title: "",
    section: "gold",
    summary: "",
    body: "",
    sortOrder: 0,
    published: true,
  });

  const load = useCallback(async () => {
    const [a, l] = await Promise.all([api("/api/admin/data/knowledge"), api("/api/admin/data/ai-logs")]);
    setArticles(a.articles ?? []);
    setLogs(l.logs ?? []);
  }, [api]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  async function add() {
    if (draft.title.trim().length < 3) return;
    await api("/api/admin/data/knowledge", { method: "POST", body: JSON.stringify(draft) });
    notify("Knowledge entry added — the AI expert can use it immediately.");
    setDraft({ title: "", section: "gold", summary: "", body: "", sortOrder: 0, published: true });
    load();
  }

  async function toggle(id: number, published: boolean) {
    await api(`/api/admin/data/knowledge/${id}`, { method: "PATCH", body: JSON.stringify({ published }) });
    load();
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this knowledge entry?")) return;
    await api(`/api/admin/data/knowledge/${id}`, { method: "DELETE" });
    notify("Knowledge entry deleted.");
    load();
  }

  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-2">
        <div
          className={`border p-6 ${configured ? "border-gold/35 bg-[rgba(168,130,60,0.08)]" : "border-lacquer/30 bg-lacquer/5"}`}
        >
          <p className="eyebrow">Google Gemini connection</p>
          <p className="mt-3 font-display text-[24px] leading-tight text-ink">
            {configured ? "API key detected — live model in use" : "GEMINI_API_KEY not configured"}
          </p>
          <p className="mt-3 text-[12.5px] leading-[1.8]">
            {configured
              ? "Customer questions are answered by Google Gemini, grounded strictly on the live product database and the knowledge base below."
              : "The assistant is currently running in catalogue-only mode: answers come from the live product records and the knowledge base, with an explicit notice. Add GEMINI_API_KEY to the server environment to enable the full Google Gemini model."}
          </p>
          <GoldDivider width={180} className="mt-5 opacity-70" />
        </div>

        <div className="border border-[color:var(--color-rule)] bg-satin/40 p-6">
          <p className="eyebrow">Recent customer questions</p>
          <ul className="mt-4 space-y-3">
            {logs.slice(0, 5).map((l) => (
              <li key={l.id} className="border-b border-[color:var(--color-rule)] pb-3">
                <p className="text-[12.5px] text-ink">{l.question}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-taupe-light">
                  {l.mode} · {l.language} · {new Date(l.createdAt).toLocaleString("en-IN")}
                </p>
              </li>
            ))}
            {!logs.length ? <li className="text-[12.5px] text-taupe-light">No questions recorded yet.</li> : null}
          </ul>
        </div>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_0.85fr]">
        <div>
          <p className="eyebrow">Jewellery knowledge content · {articles.length} entries</p>
          <div className="mt-5 space-y-3">
            {articles.map((a) => (
              <div key={a.id} className="border border-[color:var(--color-rule)] bg-paper p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow">{a.section}</p>
                    <p className="mt-1.5 font-display text-[20px] leading-tight text-ink">{a.title}</p>
                    <p className="mt-2 max-w-[70ch] text-[12px] leading-[1.7] text-taupe-light">
                      {a.summary || a.body.slice(0, 160)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggle(a.id, !a.published)}
                      className="btn btn-ghost h-[32px] px-3 text-[9.5px]"
                    >
                      {a.published ? "Published" : "Hidden"}
                    </button>
                    <button
                      onClick={() => remove(a.id)}
                      className="btn btn-ghost h-[32px] px-3 text-[9.5px] text-lacquer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {!articles.length ? (
              <p className="border border-dashed border-[color:var(--color-rule)] p-8 text-center text-[12.5px] text-taupe-light">
                No knowledge content yet.
              </p>
            ) : null}
          </div>
        </div>

        <div className="border border-[color:var(--color-rule)] bg-satin/40 p-7">
          <p className="eyebrow">Add knowledge entry</p>
          <div className="mt-6 space-y-5">
            <div>
              <label className="label">Title</label>
              <input
                className="field mt-2"
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                placeholder="e.g. What 925 means on silver jewellery"
              />
            </div>
            <div>
              <label className="label">Section</label>
              <select
                className="field mt-2"
                value={draft.section}
                onChange={(e) => setDraft((d) => ({ ...d, section: e.target.value }))}
              >
                <option value="gold">Gold jewellery</option>
                <option value="silver">Silver jewellery</option>
                <option value="diamond">Diamond jewellery</option>
                <option value="artificial">Artificial & fashion jewellery</option>
                <option value="manufacturing">Manufacturing process</option>
              </select>
            </div>
            <div>
              <label className="label">Summary</label>
              <input
                className="field mt-2"
                value={draft.summary}
                onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">Body (one paragraph per line)</label>
              <textarea
                className="field mt-2 min-h-[130px] resize-y"
                value={draft.body}
                onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
              />
            </div>
            <button onClick={add} className="btn btn-solid w-full">
              Save knowledge entry
            </button>
            <p className="text-[11px] leading-[1.7] text-taupe-light">
              Published entries are used by the AI jewellery expert for education questions and are
              shown on the Jewellery Knowledge page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsPanel({
  api,
  notify,
}: {
  api: (path: string, init?: RequestInit) => Promise<any>;
  notify: (m: string) => void;
}) {
  const [threshold, setThreshold] = useState("2");

  useEffect(() => {
    api("/api/admin/data/settings")
      .then((data) => {
        if (data.settings?.default_low_stock_threshold) setThreshold(data.settings.default_low_stock_threshold);
      })
      .catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    await api("/api/admin/data/settings", {
      method: "POST",
      body: JSON.stringify({ key: "default_low_stock_threshold", value: threshold }),
    });
    notify("Default low-stock threshold saved.");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="border border-[color:var(--color-rule)] bg-satin/40 p-7">
        <p className="eyebrow">Inventory defaults</p>
        <label className="label mt-6 block">Default low-stock threshold</label>
        <input
          type="number"
          min={1}
          className="field tnum mt-2 max-w-[180px]"
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
        />
        <p className="mt-3 text-[11.5px] leading-[1.8] text-taupe-light">
          New products created in the dashboard start with this threshold. At or below it the product
          is flagged as low stock; at one unit it becomes a last-piece alert; at zero it is
          automatically marked out of stock.
        </p>
        <button onClick={save} className="btn btn-solid mt-6">
          Save settings
        </button>
      </div>

      <div className="border border-[color:var(--color-rule)] p-7">
        <p className="eyebrow">Business & ownership</p>
        <dl className="mt-6 space-y-3 text-[12.5px]">
          {[
            ["Business", "ZVPRODUCTS"],
            ["Phone", SITE.phoneDisplay],
            ["Email", SITE.email],
            ["Instagram", SITE.instagramHandle],
            ["Domain", "Configure the official domain in the hosting provider's dashboard"],
            ["SSL / HTTPS", "Enable automatic certificate issuance on the hosting provider"],
            ["Database", "PostgreSQL — scheduled dumps recommended (pg_dump, daily, 30-day retention)"],
            ["Source code", "Owned by the business; deploy from the business repository"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-[color:var(--color-rule)] pb-2.5">
              <dt className="text-taupe-light">{k}</dt>
              <dd className="text-right text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
