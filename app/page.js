"use client";

import React, { useMemo, useState, useEffect } from "react";

const CURRENCY = "€";
const SHIPPING_FR_FLAT = 6;

const BASE_PRICES = {
  pointes: 60,
  elastiques: 17,
  justaucorps: 25,
  sac_petit: 20,
  sac_grand: 30,
};

function classNames(...c) { return c.filter(Boolean).join(" "); }
function formatPrice(n) { return `${n.toFixed(2)} ${CURRENCY}`; }

const Card = ({ children }) => (
  <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-5">{children}</div>
);
const SectionTitle = ({ children }) => (<h2 className="text-xl font-semibold tracking-tight mb-3">{children}</h2>);
const Label = ({ htmlFor, children }) => (<label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">{children}</label>);
const Input = (props) => (<input {...props} className={classNames("w-full rounded-xl border border-gray-300 px-3 py-2","focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-gray-400", props.className)} />);
const Select = (props) => (<select {...props} className={classNames("w-full rounded-xl border border-gray-300 px-3 py-2 bg-white","focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-gray-400", props.className)} />);
const Button = ({ children, variant = "primary", className, ...rest }) => {
  const styles = {
    primary: "bg-black text-white hover:bg-black/90",
    outline: "border border-gray-300 hover:bg-gray-50",
    soft: "bg-gray-100 hover:bg-gray-200",
  };
  return <button {...rest} className={classNames("rounded-xl px-4 py-2 text-sm font-medium transition", styles[variant], className)}>{children}</button>;
};

function placeholderUrl(label) { const txt = encodeURIComponent(label); return `https://placehold.co/600x400?text=${txt}`; }

export default function Page() {
  const [tab, setTab] = useState("shop"); // shop | seller
  const [showSellerNav, setShowSellerNav] = useState(false);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newListing, setNewListing] = useState("");
  const [catalog, setCatalog] = useState(() => initialCatalog());

  useEffect(() => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.get("seller") === "1") setShowSellerNav(true);
    }
  }, []);

  // Make seller tab visible via ?seller=1
  useEffect(() => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.get("seller") === "1") setTab("shop");
    }
  }, []);

  const cartSubtotal = useMemo(() => cart.reduce((s, it) => s + it.price * it.quantity, 0), [cart]);
  const cartShipping = cart.length > 0 ? SHIPPING_FR_FLAT : 0;
  const cartTotal = cartSubtotal + cartShipping;

  function initialCatalog() {
    return [
      { sku: "pointes", name: "Pointes", price: BASE_PRICES.pointes, img: placeholderUrl("Pointes"),
        options: { Marque: ["Merlet", "Freed", "Bloch", "Sansha"], Pointure: ["34","35","36","37","38","39","40","41"], "Élastiques cousus (+17€)": ["Non","Oui"], }, },
      { sku: "justaucorps", name: "Justaucorps", price: BASE_PRICES.justaucorps, img: placeholderUrl("Justaucorps"),
        options: { Couleur: ["Noir","Rose","Blanc","Bordeaux"], Taille: ["XS","S","M","L","XL"], }, },
      { sku: "sac", name: "Sac de danse", img: placeholderUrl("Sac"),
        options: { Marque: ["Capezio","Bloch","Sansha"], Taille: ["Petit","Grand"], },
        dynamicPrice: (opts) => (opts?.Taille === "Grand" ? BASE_PRICES.sac_grand : BASE_PRICES.sac_petit),
      },
    ];
  }

  function addToCart(item) {
    setCart(prev => {
      const idx = prev.findIndex(p => p.name === item.name && JSON.stringify(p.options) === JSON.stringify(item.options));
      if (idx >= 0) { const copy = [...prev]; copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + item.quantity }; return copy; }
      return [...prev, item];
    });
  }
  function removeFromCart(index) { setCart(prev => prev.filter((_, i) => i !== index)); }

  function handleCheckout(form) {
    const fd = new FormData(form);
    const addr = {
      name: fd.get("name")?.toString().trim(),
      email: fd.get("email")?.toString().trim(),
      address: fd.get("address")?.toString().trim(),
      city: fd.get("city")?.toString().trim(),
      postcode: fd.get("postcode")?.toString().trim(),
      country: fd.get("country")?.toString().trim(),
    };
    const isFrance = (addr.country || "").toLowerCase() === "france";
    const cpOk = /^(\d{5})$/.test(addr.postcode || "");
    if (!isFrance) { alert("Livraison uniquement en France."); return; }
    if (!cpOk) { alert("Merci de saisir un code postal français à 5 chiffres."); return; }
    if (!addr.name || !addr.email || !addr.address || !addr.city) { alert("Merci de compléter tous les champs obligatoires."); return; }

    const order = {
      id: `CMD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      items: cart,
      subtotal: cartSubtotal,
      shipping: cartShipping,
      total: cartTotal,
      customer: { name: addr.name, email: addr.email },
      address: addr,
      shipped: false,
      createdAt: new Date().toISOString(),
    };
    setOrders(prev => [order, ...prev]);
    setCart([]);
    alert(`Paiement simulé accepté. Numéro de commande : ${order.id}`);
    setTab("shop");
  }

  function parseNewListing(text) {
    const name = (text || "").trim();
    if (!name) return null;
    return { sku: `cust-${Math.random().toString(36).slice(2, 8)}`, name, price: 10, img: placeholderUrl(name), options: null };
  }
  function addNewListing(e) {
    e.preventDefault();
    const p = parseNewListing(newListing);
    if (!p) return;
    setCatalog(prev => [p, ...prev]);
    setNewListing("");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 backdrop-blur bg-white/70 border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-black" />
            <span className="font-semibold">Boutique Danse</span>
          </div>
          <nav className="flex items-center gap-2">
            <Button variant={tab === "shop" ? "primary" : "outline"} onClick={() => setTab("shop")}>Boutique</Button>
            {showSellerNav && (
              <Button variant={tab === "seller" ? "primary" : "outline"} onClick={() => setTab("seller")}>Côté vendeur</Button>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {tab === "shop" ? (
          <ShopView
            catalog={catalog}
            addToCart={addToCart}
            cart={cart}
            removeFromCart={removeFromCart}
            cartSubtotal={cartSubtotal}
            cartShipping={cartShipping}
            cartTotal={cartTotal}
            onCheckout={handleCheckout}
          />
        ) : (
          <SellerView
            orders={orders}
            setOrders={setOrders}
            newListing={newListing}
            setNewListing={setNewListing}
            addNewListing={addNewListing}
          />
        )}
      </main>

      <footer className="border-t border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-6 text-xs text-gray-500 flex justify-between">
          <div>Livraison uniquement en France. Frais fixes : {formatPrice(SHIPPING_FR_FLAT)}</div>
          <div>Page sobre • Extensible plus tard • Accès vendeur via ?seller=1</div>
        </div>
      </footer>
    </div>
  );
}

function ShopView({ catalog, addToCart, cart, removeFromCart, cartSubtotal, cartShipping, cartTotal, onCheckout }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <SectionTitle>Produits</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {catalog.map((p) => (<ProductCard key={p.sku} product={p} onAdd={addToCart} />))}
        </div>
      </div>
      <div className="lg:col-span-1 space-y-6">
        <SectionTitle>Panier</SectionTitle>
        <Card>
          {cart.length === 0 ? (
            <p className="text-sm text-gray-600">Votre panier est vide.</p>
          ) : (
            <div className="space-y-4">
              {cart.map((it, idx) => (
                <div key={idx} className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium">{it.name}</div>
                    {it.options && (
                      <ul className="text-xs text-gray-600">
                        {Object.entries(it.options).map(([k, v]) => (
                          <li key={k}><span className="text-gray-500">{k} :</span> {v}</li>
                        ))}
                      </ul>
                    )}
                    <div className="text-xs text-gray-500">Quantité : {it.quantity}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{formatPrice(it.price * it.quantity)}</div>
                    <button onClick={() => removeFromCart(idx)} className="text-xs text-gray-500 underline mt-1">Retirer</button>
                  </div>
                </div>
              ))}
              <hr />
              <div className="flex justify-between text-sm"><span>Sous-total</span><span>{formatPrice(cartSubtotal)}</span></div>
              <div className="flex justify-between text-sm"><span>Frais de port (FR)</span><span>{formatPrice(cartShipping)}</span></div>
              <div className="flex justify-between text-base font-semibold"><span>Total</span><span>{formatPrice(cartTotal)}</span></div>
            </div>
          )}
        </Card>

        <SectionTitle>Paiement</SectionTitle>
        <Card>
          {cart.length === 0 ? <p className="text-sm text-gray-600">Ajoutez des articles pour procéder au paiement.</p> : <CheckoutForm onSubmit={onCheckout} />}
        </Card>
      </div>
    </div>
  );
}

function ProductCard({ product, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [sel, setSel] = useState(() => defaultSelections(product.options));

  const unitPrice = useMemo(() => {
    if (product.dynamicPrice) return product.dynamicPrice(sel);
    let price = product.price ?? 0;
    if (sel && Object.keys(sel).some((k) => k.toLowerCase().includes("élastiques") && sel[k] === "Oui")) {
      price += BASE_PRICES.elastiques;
    }
    return price;
  }, [product, sel]);

  function defaultSelections(options) {
    if (!options) return null;
    const entries = Object.entries(options).map(([k, arr]) => [k, arr[0]]);
    return Object.fromEntries(entries);
  }
  function updateSel(key, value) { setSel(prev => ({ ...(prev || {}), [key]: value })); }

  function handleAdd() {
    const item = {
      id: `${product.sku}-${Math.random().toString(36).slice(2, 6)}`,
      name: product.name,
      price: unitPrice,
      quantity: Math.max(1, Number(quantity) || 1),
      options: sel,
    };
    onAdd(item);
  }

  return (
    <Card>
      <img src={product.img} alt={product.name} className="w-full h-40 object-cover rounded-xl mb-3" />
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="font-semibold">{product.name}</div>
          <div className="text-sm text-gray-600">Prix unitaire : {formatPrice(unitPrice)}</div>
        </div>
      </div>
      {product.options && (
        <div className="space-y-3 mb-4">
          {Object.entries(product.options).map(([label, values]) => (
            <div key={label}>
              <Label>{label}</Label>
              <Select value={sel[label]} onChange={(e) => updateSel(label, e.target.value)}>
                {values.map((v) => (<option key={v} value={v}>{v}</option>))}
              </Select>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-center gap-3">
        <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-24" />
        <Button onClick={handleAdd}>Ajouter au panier</Button>
      </div>
    </Card>
  );
}

function CheckoutForm({ onSubmit }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(e.currentTarget); }} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div><Label htmlFor="name">Nom *</Label><Input id="name" name="name" required /></div>
        <div><Label htmlFor="email">Email *</Label><Input id="email" name="email" type="email" required /></div>
      </div>
      <div><Label htmlFor="address">Adresse *</Label><Input id="address" name="address" required /></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div><Label htmlFor="city">Ville *</Label><Input id="city" name="city" required /></div>
        <div><Label htmlFor="postcode">Code postal *</Label><Input id="postcode" name="postcode" inputMode="numeric" pattern="\d{5}" placeholder="75001" required /></div>
        <div><Label htmlFor="country">Pays *</Label><Input id="country" name="country" defaultValue="France" required /></div>
      </div>
      <p className="text-xs text-gray-500">Paiement simulé (intégration CB possible plus tard). Livraison uniquement en France.</p>
      <Button type="submit" className="w-full">Procéder au paiement</Button>
    </form>
  );
}

function SellerView({ orders, setOrders, newListing, setNewListing, addNewListing }) {
  function toggleShipped(id, checked) { setOrders(prev => prev.map(o => (o.id === id ? { ...o, shipped: checked } : o))); }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-3">
        <SectionTitle>Mettre en ligne un nouvel article</SectionTitle>
        <Card>
          <form onSubmit={addNewListing} className="space-y-3">
            <Label htmlFor="new-listing">Que voulez-vous mettre en ligne aujourd'hui ?</Label>
            <Input id="new-listing" placeholder="ex : pointes 27 merley" value={newListing} onChange={(e) => setNewListing(e.target.value)} />
            <p className="text-xs text-gray-500">Une fiche produit simple sera créée avec photo générique et prix par défaut (10€). Vous pourrez affiner plus tard.</p>
            <Button type="submit">Créer la fiche</Button>
          </form>
        </Card>
      </div>

      <div className="space-y-3">
        <SectionTitle>Commandes</SectionTitle>
        <Card>
          {orders.length === 0 ? <p className="text-sm text-gray-600">Aucune commande pour le moment.</p> : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="border border-gray-200 rounded-xl p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{o.id}</div>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={o.shipped} onChange={(e) => toggleShipped(o.id, e.target.checked)} />
                      <span>Expédié</span>
                    </label>
                  </div>
                  <div className="text-xs text-gray-600">{new Date(o.createdAt).toLocaleString()}</div>
                  <div className="mt-2 text-sm">
                    <div className="font-medium">Client</div>
                    <div>{o.customer.name} • {o.customer.email}</div>
                    <div className="text-gray-600">{o.address.address}, {o.address.postcode} {o.address.city}, {o.address.country}</div>
                  </div>
                  <div className="mt-2 text-sm">
                    <div className="font-medium mb-1">Articles</div>
                    <ul className="list-disc ml-5">
                      {o.items.map((it, idx) => (
                        <li key={idx}>
                          {it.quantity}× {it.name}
                          {it.options && (<span className="text-gray-600"> — {Object.entries(it.options).map(([k,v]) => `${k}: ${v}`).join(", ")}</span>)}
                          <span className="ml-2">({formatPrice(it.price * it.quantity)})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-3 flex flex-col items-end text-sm">
                    <div>Sous-total : {formatPrice(o.subtotal)}</div>
                    <div>Port : {formatPrice(o.shipping)}</div>
                    <div className="font-semibold">Total : {formatPrice(o.total)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
