import { useMemo, useState } from "react";
import { Search, ShoppingCart, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// ==== MOCK DE PRODUTOS (simulação) ====
const models = [
  {
    id: 1,
    name: "Casa Moderna",
    category: "Arquitetura",
    price: 49.9,
    version: "SketchUp 2022+",
    sizeMB: 24.3,
    polys: "~150k faces",
    materials: ["Concreto", "Vidro", "Aço"],
    description:
      "Residência contemporânea com volumetria em balanço, layers organizados e materiais PBR aplicados. Inclui cenas de câmera e estilos configurados.",
    images: [
      "https://via.placeholder.com/1200x650",
      "https://via.placeholder.com/1200x650",
    ],
  },
  {
    id: 2,
    name: "Sofá 3 Lugares",
    category: "Móveis",
    price: 19.9,
    version: "SketchUp 2019+",
    sizeMB: 8.6,
    polys: "~35k faces",
    materials: ["Tecido", "Madeira"],
    description:
      "Sofá moderno com costuras modeladas, medidas reais e componentes dinâmicos para variação de cores.",
    images: [
      "https://via.placeholder.com/1200x650",
      "https://via.placeholder.com/1200x650",
    ],
  },
  {
    id: 3,
    name: "Carro SUV",
    category: "Veículos",
    price: 29.9,
    version: "SketchUp 2020+",
    sizeMB: 15.2,
    polys: "~90k faces",
    materials: ["Pintura", "Metal", "Vidro"],
    description:
      "Modelo automotivo otimizado para cenas urbanas, rodas como componentes e layers para portas/vidros.",
    images: [
      "https://via.placeholder.com/1200x650",
      "https://via.placeholder.com/1200x650",
    ],
  },
];

// ==== COMPONENTE PRINCIPAL ====
export default function Sket3D() {
  type CartItem = { id: number; qty: number };

  const [view, setView] = useState<"home" | "product" | "cart" | "checkout" | "success">("home");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const [selected, setSelected] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderCode, setOrderCode] = useState<string>("");

  const categories = useMemo(() => ["Todas", ...Array.from(new Set(models.map(m => m.category)))], []);

  const filteredModels = models.filter((m) => {
    const okSearch = m.name.toLowerCase().includes(search.toLowerCase());
    const okCat = category === "Todas" || m.category === category;
    return okSearch && okCat;
  });

  const fullCart = cart.map(ci => ({ ...ci, model: models.find(m => m.id === ci.id)! }));
  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);
  const cartTotal = fullCart.reduce((acc, i) => acc + i.model.price * i.qty, 0);

  function addToCart(modelId: number, qty: number = 1) {
    setCart(prev => {
      const idx = prev.findIndex(p => p.id === modelId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
        return copy;
      }
      return [...prev, { id: modelId, qty }];
    });
  }

  function removeFromCart(modelId: number) {
    setCart(prev => prev.filter(p => p.id !== modelId));
  }

  function setQty(modelId: number, qty: number) {
    if (qty <= 0) return removeFromCart(modelId);
    setCart(prev => prev.map(p => (p.id === modelId ? { ...p, qty } : p)));
  }

  function goHome() { setView("home"); setSelected(null); }
  function openProduct(id: number) { setSelected(id); setView("product"); }

  function handleBuyNow(id: number) {
    addToCart(id, 1);
    setView("checkout");
  }

  function handleCheckoutSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cart.length === 0) return;
    const code = "SKT-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    setOrderCode(code);
    setView("success");
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* HEADER */}
      <header className="flex justify-between items-center p-4 shadow-sm bg-white sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button onClick={goHome} className="p-2 rounded-xl hover:bg-gray-100"><Home className="w-5 h-5"/></button>
          <h1 className="text-2xl font-bold text-blue-600">Sket3D</h1>
        </div>
        <div className="flex items-center gap-3 max-w-xl w-full">
          <div className="hidden md:flex items-center border rounded-xl px-3 py-2 w-full">
            <Search className="w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar modelos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="p-1 outline-none w-full"
            />
          </div>
          <Button variant="secondary" onClick={() => setView("cart")} className="relative">
            <ShoppingCart className="w-4 h-4 mr-2" /> Carrinho
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full px-1">
                {cartCount}
              </span>
            )}
          </Button>
        </div>
      </header>

      {/* HERO */}
      {view === "home" && (
        <>
          <section className="bg-blue-600 text-white py-16 text-center">
            <h2 className="text-4xl font-bold mb-3">Modelos 3D em SketchUp</h2>
            <p className="mb-6">Sua biblioteca de modelos pronta para download</p>
            <div className="flex justify-center gap-3">
              <div className="flex items-center border rounded-xl px-3 py-2 bg-white text-gray-900 w-full max-w-lg">
                <Search className="w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Busque por casa, sofá, carro..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="p-1 outline-none w-full bg-transparent"
                />
              </div>
            </div>
          </section>

          {/* FILTROS */}
          <div className="px-6 pt-6 flex flex-wrap items-center gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-2xl border ${category===cat?"bg-blue-600 text-white border-blue-600":"bg-white hover:bg-gray-100"}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* GRID DE MODELOS */}
          <main className="flex-1 p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredModels.map((model) => (
              <Card key={model.id} className="shadow-lg hover:shadow-xl transition cursor-pointer" onClick={() => openProduct(model.id)}>
                <img src={model.images[0]} alt={model.name} className="rounded-t-2xl aspect-video object-cover" />
                <CardContent className="p-4">
                  <h3 className="text-lg font-semibold">{model.name}</h3>
                  <p className="text-sm text-gray-500">{model.category}</p>
                  <p className="font-bold mt-2">R$ {model.price.toFixed(2)}</p>
                  <Button className="mt-3 w-full" onClick={(e) => { e.stopPropagation(); addToCart(model.id); }}>
                    Adicionar ao Carrinho
                  </Button>
                </CardContent>
              </Card>
            ))}
          </main>
        </>
      )}

      {/* PÁGINA DO PRODUTO */}
      {view === "product" && selected !== null && (
        <ProductPage
          model={models.find(m => m.id === selected)!}
          onBack={() => setView("home")}
          onAdd={() => addToCart(selected)}
          onBuyNow={() => handleBuyNow(selected)}
        />
      )}

      {/* CARRINHO */}
      {view === "cart" && (
        <CartPage
          items={fullCart}
          total={cartTotal}
          onQty={setQty}
          onRemove={removeFromCart}
          onBack={() => setView("home")}
          onCheckout={() => setView("checkout")}
        />
      )}

      {/* CHECKOUT */}
      {view === "checkout" && (
        <CheckoutPage
          items={fullCart}
          total={cartTotal}
          onBack={() => setView("cart")}
          onSubmit={handleCheckoutSubmit}
        />
      )}

      {/* SUCESSO */}
      {view === "success" && (
        <SuccessPage code={orderCode} items={fullCart} onHome={goHome} />
      )}

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-300 text-center py-6 mt-6">
        <p>© 2025 Sket3D - Todos os direitos reservados</p>
        <p className="text-sm">Sua biblioteca de modelos SketchUp, pronta para download</p>
      </footer>
    </div>
  );
}

// ==== COMPONENTES DE PÁGINA ====
function ProductPage({ model, onBack, onAdd, onBuyNow }: { model: any; onBack: () => void; onAdd: () => void; onBuyNow: () => void; }) {
  return (
    <div className="px-4 md:px-8 py-6">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4">
        <ArrowLeft className="w-4 h-4"/> Voltar
      </button>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <img src={model.images[0]} alt={model.name} className="rounded-2xl w-full aspect-video object-cover" />
          <img src={model.images[1]} alt={model.name} className="rounded-2xl w-full aspect-video object-cover" />
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2">{model.name}</h2>
          <p className="text-gray-500 mb-4">{model.category}</p>
          <p className="text-3xl font-semibold mb-4">R$ {model.price.toFixed(2)}</p>
          <p className="mb-4 text-gray-700">{model.description}</p>
          <ul className="text-sm text-gray-700 grid grid-cols-1 md:grid-cols-2 gap-2 mb-6">
            <li><span className="font-semibold">Versão:</span> {model.version}</li>
            <li><span className="font-semibold">Tamanho:</span> {model.sizeMB} MB</li>
            <li><span className="font-semibold">Polígonos:</span> {model.polys}</li>
            <li><span className="font-semibold">Materiais:</span> {model.materials.join(", ")}</li>
          </ul>
          <div className="flex gap-3">
            <Button className="flex-1" onClick={onAdd}>Adicionar ao Carrinho</Button>
            <Button className="flex-1" onClick={onBuyNow}>Comprar Agora</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartPage({ items, total, onQty, onRemove, onBack, onCheckout }: { items: any[]; total: number; onQty: (id:number, qty:number)=>void; onRemove:(id:number)=>void; onBack:()=>void; onCheckout:()=>void; }) {
  return (
    <div className="px-4 md:px-8 py-6">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4">
        <ArrowLeft className="w-4 h-4"/> Voltar para a Biblioteca
      </button>
      <h2 className="text-2xl font-bold mb-4">Seu Carrinho</h2>
      {items.length === 0 ? (
        <p className="text-gray-600">Seu carrinho está vazio.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {items.map((it) => (
              <div key={it.id} className="bg-white rounded-2xl p-4 border flex items-center gap-4">
                <img src={it.model.images[0]} alt={it.model.name} className="w-28 h-20 object-cover rounded-xl" />
                <div className="flex-1">
                  <p className="font-semibold">{it.model.name}</p>
                  <p className="text-sm text-gray-500">{it.model.category}</p>
                  <p className="font-bold mt-1">R$ {it.model.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1 border rounded-xl" onClick={() => onQty(it.id, it.qty - 1)}>-</button>
                  <span className="min-w-[2rem] text-center">{it.qty}</span>
                  <button className="px-3 py-1 border rounded-xl" onClick={() => onQty(it.id, it.qty + 1)}>+</button>
                </div>
                <button className="px-3 py-1 border rounded-xl hover:bg-red-50" onClick={() => onRemove(it.id)}>Remover</button>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl p-4 border h-fit">
            <h3 className="text-lg font-semibold mb-2">Resumo</h3>
            <div className="flex justify-between text-sm mb-2"><span>Subtotal</span><span>R$ {total.toFixed(2)}</span></div>
            <div className="flex justify-between text-sm mb-2"><span>Taxas</span><span>R$ 0,00</span></div>
            <div className="flex justify-between font-semibold text-lg mb-4"><span>Total</span><span>R$ {total.toFixed(2)}</span></div>
            <Button disabled={items.length===0} className="w-full" onClick={onCheckout}>Ir para o Checkout</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function CheckoutPage({ items, total, onBack, onSubmit }: { items:any[]; total:number; onBack:()=>void; onSubmit:(e:React.FormEvent<HTMLFormElement>)=>void; }) {
  return (
    <div className="px-4 md:px-8 py-6">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4">
        <ArrowLeft className="w-4 h-4"/> Voltar ao Carrinho
      </button>
      <h2 className="text-2xl font-bold mb-6">Checkout</h2>
      <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-4 border space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nome completo</label>
            <input className="w-full border rounded-xl px-3 py-2" required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">E-mail</label>
              <input type="email" className="w-full border rounded-xl px-3 py-2" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">CPF (opcional)</label>
              <input className="w-full border rounded-xl px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Forma de pagamento</label>
            <select className="w-full border rounded-xl px-3 py-2" defaultValue="pix">
              <option value="pix">PIX</option>
              <option value="card">Cartão de Crédito</option>
              <option value="paypal">PayPal</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" required />
            Li e aceito os termos de uso e política de privacidade
          </label>
          <Button type="submit" className="w-full">Finalizar compra</Button>
        </div>
        <div className="bg-white rounded-2xl p-4 border h-fit">
          <h3 className="text-lg font-semibold mb-3">Resumo do Pedido</h3>
          <div className="space-y-3">
            {items.map(it => (
              <div key={it.id} className="flex justify-between text-sm">
                <span>{it.model.name} x{it.qty}</span>
                <span>R$ {(it.model.price * it.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-semibold text-lg mt-4">
            <span>Total</span>
            <span>R$ {total.toFixed(2)}</span>
          </div>
        </div>
      </form>
    </div>
  );
}

function SuccessPage({ code, items, onHome }: { code:string; items:any[]; onHome:()=>void }) {
  return (
    <div className="px-4 md:px-8 py-12 text-center">
      <h2 className="text-3xl font-bold text-green-600 mb-2">Pagamento aprovado!</h2>
      <p className="text-gray-600 mb-6">Pedido <span className="font-mono bg-gray-100 px-2 py-1 rounded">{code}</span> confirmado.</p>
      <div className="max-w-xl mx-auto bg-white rounded-2xl p-6 border text-left">
        <h3 className="text-lg font-semibold mb-3">Seus downloads</h3>
        <ul className="space-y-2">
          {items.map(it => (
            <li key={it.id} className="flex justify-between items-center">
              <span>{it.model.name} (.skp)</span>
              {/* Em produção: gerar URLs seguras após pagamento */}
              <a className="underline text-blue-600" href="#" onClick={(e)=>e.preventDefault()}>Baixar</a>
            </li>
          ))}
        </ul>
      </div>
      <Button className="mt-6" onClick={onHome}>Voltar para a Home</Button>
    </div>
  );
}
