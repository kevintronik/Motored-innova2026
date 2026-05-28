import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingCart, 
  Search, 
  MessageSquare, 
  Send, 
  X, 
  Plus, 
  Minus, 
  Trash2, 
  Sparkles, 
  Car, 
  CheckCircle2, 
  AlertCircle, 
  Filter, 
  ArrowRight, 
  Truck, 
  Check, 
  ShoppingBag, 
  ChevronDown, 
  Store,
  FileText,
  RefreshCw,
  PhoneCall,
  HelpCircle,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, VehicleFilter, ChatMessage } from './types';
import { PRODUCTS_DATABASE } from './data/products';
import { ProductIcon } from './components/ProductIcon';

export default function App() {
  // Shopping Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | undefined>(undefined);

  // Active Vehicle Filters state
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleFilter | null>(null);
  const [customFilterOpen, setCustomFilterOpen] = useState(false);
  
  // Form fields for custom vehicle setup
  const [brandInput, setBrandInput] = useState('');
  const [modelInput, setModelInput] = useState('');
  const [yearInput, setYearInput] = useState('2018');
  const [engineInput, setEngineInput] = useState('');

  // UI state for filters or categories
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Custom logo state to support automated recovery and fallback switching
  const [logoUrl, setLogoUrl] = useState<string>("https://www.transportespesadossa.com/Imagenes/WsLogo.png");

  // AI Active Cross-selling Recommendation Box States
  const [recommendationText, setRecommendationText] = useState<string>(
    "¡Qué tal, jefe! Añada un repuesto al carrito y de inmediato le busco los complementos premium en mostrador para que le quede el trabajo garantizado al 100%."
  );
  const [suggestedProduct, setSuggestedProduct] = useState<Product | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  // AI Chat Bot Expert assistant states
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "initial_1",
      sender: "ia",
      text: "¡Vaya, jefe! Qué alegría tenerlo aquí en Motored El Salvador. Soy el Asesor Motored, su consultor técnico de repuestos pesados de confianza. ¿Qué pieza anda buscando hoy para su máquina? Dígame el modelo de su camión o bus y de inmediato le confirmo la compatibilidad para que ruede al 100%. 🇸🇻⚙️",
      timestamp: new Date().toLocaleTimeString("es-SV", { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatTyping, setChatTyping] = useState(false);
  const [hasNewChatAlert, setHasNewChatAlert] = useState(false);

  // Cart Abandonment Prevention triggers
  const [showExitWarning, setShowExitWarning] = useState(false);

  // PedidosYa-style Checkout form states
  const [pedidosYaOpen, setPedidosYaOpen] = useState(false);
  const [checkoutDeliveryType, setCheckoutDeliveryType] = useState<'domicilio' | 'retiro'>('domicilio');
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState<'tarjeta' | 'contra_entrega'>('tarjeta');
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState('');
  const [checkoutAddress, setCheckoutAddress] = useState('');
  const [checkoutBranch, setCheckoutBranch] = useState('sansalvador_centro');
  const [checkoutCardName, setCheckoutCardName] = useState('');
  const [checkoutCardNumber, setCheckoutCardNumber] = useState('');
  const [checkoutCardExpiry, setCheckoutCardExpiry] = useState('');
  const [checkoutCardCVC, setCheckoutCardCVC] = useState('');
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);
  const [orderReceipt, setOrderReceipt] = useState<any | null>(null);

  // Refs for auto scrolling chat
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom when message arrives
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, chatTyping]);

  // Common preconfigured Vehicles in El Salvador for fast UX selection
  const SALVADORAN_CARS_PRESETS = [
    { brand: "KENWORTH", model: "T680", year: "2020", engine: "PACCAR MX-13 12.9L" },
    { brand: "FREIGHTLINER", model: "Cascadia", year: "2019", engine: "Detroit DD15 14.8L" },
    { brand: "MERCEDES BENZ", model: "Actros", year: "2018", engine: "OM471 Turbo Diesel" },
    { brand: "HIGER", model: "Bus KLQ6129", year: "2021", engine: "Cummins ISL 8.9L" }
  ];

  // Load cart from localStorage on init
  useEffect(() => {
    const savedCart = localStorage.getItem('motored_saved_cart');
    const savedVehicle = localStorage.getItem('motored_saved_vehicle');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error(e);
      }
    }
    if (savedVehicle) {
      try {
        setSelectedVehicle(JSON.parse(savedVehicle));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Save cart & vehicle on transitions
  useEffect(() => {
    localStorage.setItem('motored_saved_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (selectedVehicle) {
      localStorage.setItem('motored_saved_vehicle', JSON.stringify(selectedVehicle));
    } else {
      localStorage.removeItem('motored_saved_vehicle');
    }
  }, [selectedVehicle]);

  // Active IA Recommendation trigger when Cart changes
  useEffect(() => {
    if (cart.length === 0) {
      setRecommendationText("¡Qué tal, jefe! Añada un repuesto al carrito y de inmediato le busco los complementos premium en mostrador para que le quede el trabajo garantizado al 100%.");
      setSuggestedProduct(null);
      return;
    }

    if (!lastAddedId) return;

    const fetchRecommendation = async () => {
      setAiLoading(true);
      try {
        const response = await fetch('/api/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cartItems: cart.map(item => ({ productId: item.product.id, name: item.product.name, price: item.product.price })),
            lastAddedId,
            vehicle: selectedVehicle
          })
        });
        const data = await response.json();
        setRecommendationText(data.recommendationText);
        setSuggestedProduct(data.suggestedProduct || null);
      } catch (err) {
        console.error("Error fetching recommendation:", err);
      } finally {
        setAiLoading(false);
      }
    };

    fetchRecommendation();
  }, [cart.length, lastAddedId, selectedVehicle]);

  // Add Product to Cart
  const handleAddToCart = (product: Product, quiet = false) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === product.id);
      if (existing) {
        return prevCart.map(item => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });

    setLastAddedId(product.id);
    
    if (!quiet) {
      setCartOpen(true); // Open Sidebar for Venta Activa
    }
  };

  // Modify quantity of items in cart
  const updateCartItemQuantity = (productId: string, delta: number) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  // Remove directly from cart
  const handleRemoveItem = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  // Switch Quick Vehicle selection
  const selectQuickVehicle = (preset: typeof SALVADORAN_CARS_PRESETS[0]) => {
    const filter: VehicleFilter = {
      brand: preset.brand,
      model: preset.model,
      year: preset.year,
      engine: preset.engine
    };
    setSelectedVehicle(filter);
    setCustomFilterOpen(false);

    // Notify user from AI chatbot in real-time
    const svTime = new Date().toLocaleTimeString("es-SV", { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [
      ...prev,
      {
        id: "sys_" + Date.now(),
        sender: "ia",
        text: `¡Excelente de ley, mi estimado! Ya puse aquí en el sistema de mostrador que anda en un ${preset.brand} ${preset.model} ${preset.year} y motor ${preset.engine}. Cabal, ahora todas las luces del catálogo se pondrán en verde para confirmarle qué piezas le son 100% compatibles y cuáles no. ¡Un viaje seguro ante todo!`,
        timestamp: svTime
      }
    ]);
    setHasNewChatAlert(true);
  };

  // Custom Vehicle submission
  const handleCustomVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandInput || !modelInput) return;

    const filter: VehicleFilter = {
      brand: brandInput,
      model: modelInput,
      year: yearInput,
      engine: engineInput || "Motor estándar de fábrica"
    };
    setSelectedVehicle(filter);
    setCustomFilterOpen(false);

    // Send AI message check
    const svTime = new Date().toLocaleTimeString("es-SV", { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [
      ...prev,
      {
        id: "sys_" + Date.now(),
        sender: "ia",
        text: `¡Anotadísimo, jefe! Registré su ${brandInput} ${modelInput} año ${yearInput} en mi mostrador. Ya le tengo listas las piezas exactas para que no ande con congojas de si le queda o no. Todo certificado de toque.`,
        timestamp: svTime
      }
    ]);
    setHasNewChatAlert(true);
  };

  // Reset filter
  const resetVehicleFilter = () => {
    setSelectedVehicle(null);
    setBrandInput('');
    setModelInput('');
    setEngineInput('');
  };

  // Chat message submission
  const handleSendMessage = async (e?: React.FormEvent, presetText?: string) => {
    if (e) e.preventDefault();
    const textToSend = presetText || chatInput;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: "user_" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("es-SV", { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!presetText) setChatInput("");
    setChatTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg],
          selectedVehicle,
          cart: cart.map(i => ({ productId: i.product.id, name: i.product.name, quantity: i.quantity }))
        })
      });
      const data = await response.json();
      setChatMessages(prev => [...prev, data]);
    } catch (err) {
      console.error("Chat error:", err);
      // Simulate slow typing failure fallback
      setTimeout(() => {
        setChatMessages(prev => [
          ...prev,
          {
            id: "fallback_err_" + Date.now(),
            sender: "ia",
            text: "¡Vaya, jefe! Se me cayó un destornillador en la computadora de mostrador y perdimos la señal un ratito, pero dígame concretamente: ¿qué repuesto desea agregar? Recuerde que todas nuestras piezas tienen garantía y entrega en todo El Salvador.",
            timestamp: new Date().toLocaleTimeString("es-SV", { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }, 1000);
    } finally {
      setChatTyping(false);
    }
  };

  // Subtotal calculations
  const calculateSubtotal = () => {
    return cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  };

  // Checkout process simulation exporting to real WhatsApp
  const handleCheckoutWhatsApp = () => {
    const subtotal = calculateSubtotal();
    const vehicleText = selectedVehicle 
      ? `Vehículo: ${selectedVehicle.brand} ${selectedVehicle.model} ${selectedVehicle.year} (${selectedVehicle.engine})`
      : 'Vehículo: No especificado (Consultar con Asesor Motored)';

    const itemsText = cart.map((item, idx) => 
      `${idx + 1}. ${item.product.name} (SKU: ${item.product.sku}) - Cantidad: ${item.quantity} - Precio: $${(item.product.price * item.quantity).toFixed(2)}`
    ).join("\n");

    const messagePayload = `¡Hola Motored El Salvador! 🇸🇻⚙️\n\nQuiero confirmar mi pedido a través de la web:\n\n*PRODUCTOS PEDIDOS:*\n${itemsText}\n\n*DETALLE VEHÍCULO:*\n${vehicleText}\n\n*Total a pagar:* $${subtotal.toFixed(2)} (Pago Contra Entrega/Transferencia)\n\n¿Me confirman la compatibilidad de las piezas antes de despachar con el motorista de Motored? ¡Gracias, salú!`;
    const encoded = encodeURIComponent(messagePayload);
    window.open(`https://wa.me/50370000000?text=${encoded}`, '_blank');
  };

  // Handle PedidosYa-style Card or Pick Up checkout submission
  const handleCheckoutPedidosYaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName.trim()) return;
    if (!checkoutPhone.trim()) return;
    if (checkoutDeliveryType === 'domicilio' && !checkoutAddress.trim()) return;

    setIsProcessingOrder(true);

    // Simulate secure network transaction delay (looks professional!)
    setTimeout(() => {
      const orderId = "MR-" + Math.floor(100000 + Math.random() * 900000);
      const subtotal = calculateSubtotal();
      const deliveryFee = checkoutDeliveryType === 'domicilio' ? 3.99 : 0.00;
      const totalAmount = subtotal + deliveryFee;
      
      const receipt = {
        orderId,
        name: checkoutName,
        phone: checkoutPhone,
        deliveryType: checkoutDeliveryType,
        paymentMethod: checkoutPaymentMethod,
        branch: checkoutBranch === 'sansalvador_centro' ? 'San Salvador Centro (Calle Rubén Darío)' 
                : checkoutBranch === 'tecla' ? 'Santa Tecla (Paseo El Carmen)'
                : checkoutBranch === 'miguel' ? 'San Miguel (Centro)'
                : 'Santa Ana (Metapán)',
        address: checkoutAddress,
        cardLast4: checkoutPaymentMethod === 'tarjeta' ? (checkoutCardNumber.replace(/\D/g, '').slice(-4) || '4321') : null,
        subtotal,
        deliveryFee,
        total: totalAmount,
        date: new Date().toLocaleString('es-SV', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        items: cart.map(i => ({ name: i.product.name, qty: i.quantity, price: i.product.price }))
      };

      setOrderReceipt(receipt);
      setIsProcessingOrder(false);
      setPedidosYaOpen(false); // Close checkout form
      setCart([]); // Clear Cart upon success

      // Trigger Asesor Motored AI notification system alert as direct chat interaction
      const svTime = new Date().toLocaleTimeString("es-SV", { hour: '2-digit', minute: '2-digit' });
      setChatMessages(prev => [
        ...prev,
        {
          id: "pedidos_ya_receipt_" + Date.now(),
          sender: "ia",
          text: `¡Felicidades, Don ${checkoutName.split(' ')[0]}! 🎉 Ya registré su pedido con número ${orderId} en el mostrador central de Motored El Salvador.\n\n` +
                `Detalle: ${checkoutDeliveryType === 'domicilio' ? `🛵 Envío a domicilio por Moto-repartidor a: ${checkoutAddress}` : `🏢 Retiro programado en sucursal: ${receipt.branch}`}.\n\n` +
                `Método de Pago: ${checkoutPaymentMethod === 'tarjeta' ? `💳 Tarjeta de Crédito/Débito (Pre-autorizado seguro)` : `💵 Pago contra entrega`}.\n\n` +
                `Ya se está coordinando el empaque de repuestos con nuestro personal de mostrador. ¡Su nave va a rodar de toque!`,
          timestamp: svTime
        }
      ]);
      setHasNewChatAlert(true);
    }, 2000);
  };

  // Try to close cart with elements trigger abandonment preventer
  const closeCartWithSafetyFilter = () => {
    if (cart.length > 0) {
      setShowExitWarning(true);
    } else {
      setCartOpen(false);
    }
  };

  const categories = ['Todos', 'Frenos', 'Aceites', 'Suspensión', 'Luces', 'Filtros'];

  const filteredProducts = PRODUCTS_DATABASE.filter(prod => {
    const matchesCategory = activeCategory === 'Todos' || prod.category === activeCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          prod.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans flex flex-col selection:bg-[#E30613] selection:text-white">
      
      {/* HEADER SECTION - Solid Dark Corporate Branding */}
      <header className="sticky top-0 z-40 bg-[#1A1A1A] text-white shadow-lg" id="main_header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between h-20">
          
          {/* Logo */}
          <div className="flex items-center" id="header_logo">
            <div className="bg-white px-4 py-2 rounded-xl border border-zinc-700/50 flex items-center justify-center h-16 bg-opacity-95 shadow-md">
              <img 
                src="https://www.transportespesadossa.com/Imagenes/WsLogo.png" 
                alt="Transportes Pesados S.A." 
                className="h-12 w-auto object-contain max-w-[260px] transition duration-200"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Quick Stats banner for high conversion */}
          <div className="hidden md:flex items-center gap-6 text-xs text-zinc-400 font-mono">
            <div className="flex items-center gap-1.5 bg-zinc-800/40 rounded-full px-3 py-1 border border-zinc-800">
              <Truck className="w-3.5 h-3.5 text-[#E30613]" />
              <span className="text-zinc-300">Envíos Rápidos en 14 Departamentos</span>
            </div>
          </div>

          {/* Cart triggers */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setChatOpen(true);
                setHasNewChatAlert(false);
              }}
              className="relative p-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 transition duration-200 border border-zinc-700 text-zinc-300 hover:text-white"
              title="Hablar con el Asesor Motored IA"
              id="chat_trigger_btn"
            >
              <MessageSquare className="w-5 h-5" />
              {hasNewChatAlert && (
                <span className="absolute top-0 right-0 w-3 h-3 bg-[#E30613] rounded-full animate-ping" />
              )}
            </button>

            <button 
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-2 bg-[#E30613] hover:bg-red-700 active:scale-95 transition px-4 py-2 rounded-lg font-display font-black uppercase text-xs text-white shadow-md shadow-[#E30613]/25"
              id="cart_trigger_btn"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Mostrador</span>
              <span className="bg-white text-zinc-950 font-black text-xs px-1.5 py-0.5 rounded ml-1" id="cart_count_badge">
                {cart.reduce((a, b) => a + b.quantity, 0)}
              </span>
            </button>
          </div>

        </div>
      </header>

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6" id="main_container">
        
        {/* HERO BANNER & VEHICLE TUNING FORM (PSYCHOLOGICAL ANCHOR FOR CERTIFIED COMPATIBILITY) */}
        <section className="bg-[#1A1A1A] border border-zinc-800 rounded-2xl p-6 md:p-8 overflow-hidden relative shadow-lg" id="compatibility_hero">
          {/* Background graphics */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#E30613]/10 rounded-full blur-3xl -z-10" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-850 text-[10px] font-black font-mono text-[#E30613] tracking-widest border border-zinc-800">
                <Car className="w-3.5 h-3.5" />
                <span>FILTRO DE REPUESTOS PESADOS</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-black italic tracking-tighter uppercase text-white leading-tight">
                ¿NECESITAS AYUDA PARA <span className="text-[#E30613]">BUSCAR TU REPUESTO?</span>
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm max-w-xl leading-relaxed">
                Buscar y comprar nunca fue tan sencillo. Nuestro Asesor Motored te ayudará con la búsqueda de tu repuesto.
              </p>

              {/* Salvadoran presets section */}
              <div className="space-y-2 pt-2">
                <span className="block text-[10px] uppercase tracking-widest text-[#E30613] font-black italic">
                  Selecciona uno de los camiones o buses más comunes en El Salvador:
                </span>
                <div className="flex flex-wrap gap-2">
                  {SALVADORAN_CARS_PRESETS.map((car, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectQuickVehicle(car)}
                      className={`text-xs px-3 py-1.5 rounded-lg border font-bold uppercase transition active:scale-95 duration-150 flex items-center gap-1.5 ${
                        selectedVehicle?.model.toLowerCase() === car.model.toLowerCase()
                          ? 'bg-[#E30613] border-none text-white font-black'
                          : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:bg-zinc-750 hover:text-white'
                      }`}
                    >
                      <Car className="w-3 h-3" />
                      <span>{car.brand} {car.model}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-zinc-950/80 border border-zinc-800/60 p-5 rounded-2xl shadow-inner" id="vehicle_filter_box">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-800">
                <span className="font-display font-black uppercase text-xs text-zinc-300 flex items-center gap-1.5 tracking-wider">
                  <Filter className="w-4 h-4 text-[#E30613]" />
                  BUSCA EL REPUESTO PARA TU CAMIÓN
                </span>
                {selectedVehicle && (
                  <button 
                    onClick={resetVehicleFilter}
                    className="text-[10px] text-zinc-500 hover:text-[#E30613] transition font-mono uppercase font-bold"
                  >
                    [Reajustar]
                  </button>
                )}
              </div>

              {selectedVehicle ? (
                <div className="bg-zinc-900 border border-green-900/30 p-4 rounded-xl text-center space-y-3">
                  <div className="inline-flex py-1 px-3 bg-green-500/10 border border-green-500/20 rounded-full text-green-500 text-xs font-mono font-medium items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    Filtro Activo Certificado
                  </div>
                  <h3 className="text-white font-display text-base font-black uppercase tracking-tight">
                    {selectedVehicle.brand} {selectedVehicle.model} ({selectedVehicle.year})
                  </h3>
                  <p className="text-zinc-400 font-mono text-xs">{selectedVehicle.engine}</p>
                  
                  <div className="text-[10px] text-zinc-500 font-mono">
                    Todas las piezas de abajo te mostrarán compatibilidad en línea.
                  </div>
                  <button
                    onClick={resetVehicleFilter}
                    className="w-full text-xs py-1.5 rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-300 hover:border-[#E30613] hover:text-[#E30613] hover:bg-zinc-800/50 transition duration-150 font-bold uppercase"
                  >
                    Cambiar máquina por otra
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCustomVehicleSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] uppercase font-mono text-zinc-500 mb-1 font-bold">Marca *</label>
                      <input 
                        type="text" 
                        placeholder="Ej. Kenworth, Freightliner" 
                        required
                        value={brandInput}
                        onChange={(e) => setBrandInput(e.target.value)}
                        className="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#E30613] transition font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-mono text-zinc-500 mb-1 font-bold">Modelo *</label>
                      <input 
                        type="text" 
                        placeholder="Ej. T680, Cascadia" 
                        required
                        value={modelInput}
                        onChange={(e) => setModelInput(e.target.value)}
                        className="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#E30613] transition font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] uppercase font-mono text-zinc-500 mb-1 font-bold">Año</label>
                      <select 
                        value={yearInput}
                        onChange={(e) => setYearInput(e.target.value)}
                        className="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#E30613] transition font-mono"
                      >
                        {Array.from({ length: 17 }, (_, i) => String(2026 - i)).map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase font-mono text-zinc-500 mb-1 font-bold">Especificación Motor</label>
                      <input 
                        type="text" 
                        placeholder="Ej. 2.5 Turbo D, 1.8L" 
                        value={engineInput}
                        onChange={(e) => setEngineInput(e.target.value)}
                        className="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#E30613] transition font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 bg-[#E30613] hover:bg-red-700 transition font-display text-xs font-black py-2.5 text-white rounded-lg uppercase tracking-wider shadow-md shadow-[#E30613]/10"
                  >
                    Activar Filtro Personalizado
                  </button>
                </form>
              )}
            </div>

          </div>
        </section>

        {/* CATEGORIES NAVIGATION BAR & DYNAMIC SEARCH */}
        <section className="space-y-4" id="catalog_filters_block">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Horizontal scroll for categories */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {categories.map(cat => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 text-xs font-bold uppercase rounded-full whitespace-nowrap transition-all duration-150 active:scale-95 shadow-sm border ${
                      isActive
                        ? 'bg-[#E30613] border-[#E30613] text-white font-black'
                        : 'bg-white border-zinc-200 text-[#1A1A1A] hover:bg-zinc-50'
                    }`}
                  >
                    {cat}
                    <span className={`text-[9px] ml-1.5 px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-black/20 text-white' : 'bg-zinc-100 text-zinc-500'
                    }`}>
                      {cat === 'Todos' 
                        ? PRODUCTS_DATABASE.length 
                        : PRODUCTS_DATABASE.filter(p => p.category === cat).length
                      }
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <input
                type="text"
                placeholder="Busca por repuesto, código, marca..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-zinc-200 text-zinc-900 rounded-full px-4 py-2 pl-10 text-xs focus:outline-none focus:border-[#E30613] focus:ring-1 focus:ring-[#E30613] transition shadow-sm"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>
        </section>

        {/* PRIMARY BENTO GRID COMPONENT */}
        <section id="catalog_grid">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-zinc-100 rounded-2xl p-12 text-center text-zinc-500 space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-full border border-zinc-200 bg-amber-50 flex items-center justify-center mx-auto text-amber-500">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="font-display font-black uppercase text-zinc-900 text-lg">No encontramos productos en mostrador</h3>
              <p className="max-w-md mx-auto text-xs text-zinc-500">
                Tranquilo jefe, el Asesor Motored te puede cotizar o buscar el repuesto exacto que precisas en las distribuidoras centrales de San Salvador. Escríbele directo en el mostrador.
              </p>
              <button 
                onClick={() => {
                  setChatOpen(true);
                  handleSendMessage(undefined, "¿Tiene repuestos bajo cotización directa que no salgan en la lista?");
                }}
                className="inline-flex items-center gap-1.5 bg-zinc-100 hover:bg-[#E30613] hover:text-white border border-zinc-200 text-zinc-800 transition px-4 py-2 rounded-lg text-xs font-bold uppercase font-mono shadow-sm"
              >
                Conectar Mostrador Especial con Asesor Motored
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map(prod => {
                  
                  // Check Compatibility logic for UI feedback
                  let compatibilityStatus: 'none' | 'compatible' | 'incompatible' = 'none';
                  if (selectedVehicle) {
                    const vehicleNameComp = `${selectedVehicle.brand} ${selectedVehicle.model}`;
                    const isCompatible = prod.compatibility.some(c => c.toLowerCase() === vehicleNameComp.toLowerCase());
                    compatibilityStatus = isCompatible ? 'compatible' : 'incompatible';
                  }

                  const isInCart = cart.some(item => item.product.id === prod.id);

                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={prod.id}
                      className="bg-white border border-zinc-100 hover:border-zinc-200 hover:shadow-md rounded-2xl transition-all duration-200 overflow-hidden shadow-sm group flex flex-col justify-between text-[#1A1A1A]"
                      id={`prod_card_${prod.id}`}
                    >
                      
                      {/* Product Card Upper Container */}
                      <div className="p-5 space-y-3 flex-grow">
                        
                        {/* Categories & Brand nodes */}
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] uppercase font-mono font-black tracking-widest text-[#E30613] bg-[#FDE7E8] px-2.5 py-0.5 rounded-full">
                            {prod.category}
                          </span>
                          <span className="text-xs font-mono font-bold text-zinc-400">
                            {prod.brand}
                          </span>
                        </div>

                        {/* Layout containing graphics container next to technical information */}
                        <div className="flex gap-4">
                          
                          {/* Visual representations generated by React renderer */}
                          <div className="w-16 h-16 rounded-xl bg-zinc-50 flex-shrink-0 flex items-center justify-center border border-zinc-100 group-hover:bg-zinc-100 transition duration-150 relative shadow-inner">
                            <ProductIcon type={prod.image} className="w-9 h-9 text-[#E30613]" />
                          </div>

                          <div className="space-y-1">
                            <h3 className="font-display font-bold text-[#1A1A1A] text-sm group-hover:text-[#E30613] transition duration-150 leading-snug">
                              {prod.name}
                            </h3>
                            <span className="block text-[9px] font-mono text-zinc-400 uppercase font-semibold">
                              SKU: {prod.sku}
                            </span>
                          </div>

                        </div>

                        {/* Small descriptions snippet */}
                        <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                          {prod.description}
                        </p>

                      </div>

                      {/* Lower container containing prices and CTA actions */}
                      <div className="px-5 pb-5 space-y-3 mt-auto">
                        
                        {/* Live Compatibility UI engine feedback */}
                        <div className="pt-2 border-t border-zinc-100">
                          {compatibilityStatus === 'compatible' && (
                            <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-bold font-mono py-1 px-2.5 bg-emerald-50 rounded-lg border border-emerald-100">
                              <Check className="w-3.5 h-3.5" />
                              <span>✓ Certified compatible con tu {selectedVehicle?.model}</span>
                            </div>
                          )}
                          {compatibilityStatus === 'incompatible' && (
                            <div className="flex items-center gap-1.5 text-[10px] text-amber-600 font-bold font-mono py-1 px-2.5 bg-amber-50 rounded-lg border border-amber-100">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span className="line-clamp-1">⚠ No certif. para tu {selectedVehicle?.model} - Consulta</span>
                            </div>
                          )}
                          {compatibilityStatus === 'none' && (
                            <button
                              onClick={() => setCustomFilterOpen(true)}
                              className="w-full text-left text-[10px] hover:text-[#E30613] text-zinc-500 hover:border-[#E30613]/50 font-semibold font-mono flex items-center gap-1.5 bg-zinc-50 px-2.5 py-1.5 rounded-lg border border-zinc-200/80 transition-colors duration-150"
                            >
                              <Car className="w-3.5 h-3.5 text-[#E30613]" />
                              <span>¿Le queda a mi camión? Ver aquí</span>
                            </button>
                          )}
                        </div>

                        {/* Buying footer bar */}
                        <div className="flex items-center justify-between pt-1">
                          <div>
                            <span className="text-[9px] uppercase font-mono text-zinc-400 font-bold block">Precio Motored</span>
                            <span className="font-display font-black text-[#1A1A1A] text-xl">
                              ${prod.price.toFixed(2)}
                            </span>
                          </div>

                          <button
                            onClick={() => handleAddToCart(prod)}
                            className={`active:scale-95 transition-all px-4 py-2 rounded-lg font-display text-xs font-bold uppercase flex items-center gap-1.5 border-none shadow-sm ${
                              isInCart 
                                ? 'bg-zinc-100 text-zinc-950 hover:bg-[#E30613] hover:text-white' 
                                : 'bg-[#1A1A1A] text-white hover:bg-[#E30613]'
                            }`}
                            id={`add_btn_${prod.id}`}
                          >
                            {isInCart ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
                            {isInCart ? 'Añadido' : 'Agregar'}
                          </button>
                        </div>

                      </div>

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* DETAILED INFORMATION BOXES FOR CUSTOMER TRUST AND RETENTION */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6 text-xs" id="trust-nodes">
          <div className="bg-white border border-zinc-100 p-5 rounded-2xl flex items-start gap-4 shadow-sm hover:shadow-md transition">
            <div className="p-2.5 rounded-xl bg-zinc-50 text-[#E30613] border border-zinc-200/50">
              <Truck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-[#1A1A1A] text-sm">Moto Envíos Express SV</h4>
              <p className="text-zinc-500 leading-relaxed">Entregamos de inmediato en todo San Salvador, Santa Ana, San Miguel y La Libertad. Cobramos contra entrega.</p>
            </div>
          </div>
          <div className="bg-white border border-zinc-100 p-5 rounded-2xl flex items-start gap-4 shadow-sm hover:shadow-md transition">
            <div className="p-2.5 rounded-xl bg-zinc-50 text-[#E30613] border border-zinc-200/50">
              <Check className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-[#1A1A1A] text-sm">Mostrador Diésel Certificado</h4>
              <p className="text-zinc-500 leading-relaxed">Disponemos del inventario más completo de repuestos de alto tonelaje para transporte pesado regular.</p>
            </div>
          </div>
          <div className="bg-white border border-zinc-100 p-5 rounded-2xl flex items-start gap-4 shadow-sm hover:shadow-md transition">
            <div className="p-2.5 rounded-xl bg-zinc-50 text-[#E30613] border border-zinc-200/50">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-[#1A1A1A] text-sm">Mostrador Premium de Consulta</h4>
              <p className="text-zinc-500 leading-relaxed">Nuestro Asesor Motored tiene comunicación directa con importadoras de repuestos originales de primera calidad.</p>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER COOPERATIVE LOGS */}
      <footer className="bg-white border-t border-zinc-200 py-8 text-center text-xs text-zinc-500 space-y-2 mt-12 shadow-inner">
        <p>© 2026 Motored El Salvador. Todos los derechos reservados. San Salvador, El Salvador, C.A.</p>
        <p className="font-mono text-[9px] text-[#E30613]/85 uppercase font-black tracking-wider">Powered by Smart Core AI Mostrador Server System | UTF-8 Latency Secure</p>
      </footer>

      {/* SHOPPING CART OVERLAY PANEL (SIDE-DRAWER WITH LA VENTA ACTIVA DE LA IA) */}
      <AnimatePresence>
        {cartOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={closeCartWithSafetyFilter}
              className="fixed inset-0 bg-black z-50 pointer-events-auto"
            />
            
            {/* Sidebar container */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white border-l border-zinc-250 shadow-2xl z-50 flex flex-col justify-between text-[#1A1A1A]"
              id="shopping_cart_drawer"
            >
              
              {/* Cart Drawer Header */}
              <div className="p-5 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between h-20">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded bg-[#E30613] flex items-center justify-center text-white">
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-display font-black text-zinc-900 text-sm uppercase tracking-wide">Mi Carrito de Compras</h2>
                    <span className="block text-[8px] text-[#E30613] uppercase tracking-widest font-mono font-black mt-0.5">
                      MOTORED MOSTRADOR ACTIVO
                    </span>
                  </div>
                </div>
                <button
                  onClick={closeCartWithSafetyFilter}
                  className="p-1.5 px-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-650 hover:text-zinc-900 transition text-[10px] font-mono uppercase font-bold border border-zinc-200 shadow-sm"
                >
                  Cerrar [Esc]
                </button>
              </div>

              {/* Cart Drawer Content (Scrollable) */}
              <div className="flex-grow overflow-y-auto p-4 space-y-6">
                
                {/* Product List Rows inside Cart */}
                <div className="space-y-3">
                  <span className="block text-xs uppercase tracking-wider text-zinc-400 font-bold font-mono">
                    PIEZAS EN TU PEDIDO ({cart.length})
                  </span>

                  {cart.length === 0 ? (
                    <div className="text-center py-6 text-zinc-400 space-y-2">
                      <ShoppingBag className="w-10 h-10 mx-auto text-zinc-300 animate-bounce" />
                      <p className="text-xs">El mostrador está vacío, mi estimado jefe.</p>
                      <button 
                        onClick={() => setCartOpen(false)}
                        className="text-xs text-[#E30613] underline hover:text-red-700 transition font-bold"
                      >
                        Ver Repuestos Disponibles
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cart.map(item => (
                        <div 
                          key={item.product.id}
                          className="bg-white border border-zinc-200 p-3 rounded-xl flex gap-3.5 justify-between items-center shadow-sm"
                        >
                          <div className="flex gap-2.5 items-center">
                            <div className="w-11 h-11 rounded-lg bg-zinc-50 flex items-center justify-center border border-zinc-200/80 flex-shrink-0 shadow-inner">
                              <ProductIcon type={item.product.image} className="w-6 h-6 text-[#E30613]" />
                            </div>
                            <div>
                              <h4 className="font-display font-bold text-zinc-900 text-xs leading-snug line-clamp-1">
                                {item.product.name}
                              </h4>
                              <span className="block text-[9px] font-mono text-zinc-400 uppercase font-bold">
                                SKU: {item.product.sku}
                              </span>
                              <span className="text-xs font-black text-[#E30613] font-mono mt-0.5 block">
                                ${item.product.price.toFixed(2)}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                            {/* Quantity buttons modifiers */}
                            <div className="flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 p-0.5 rounded-lg">
                              <button 
                                onClick={() => updateCartItemQuantity(item.product.id, -1)}
                                className="p-1 rounded bg-white hover:bg-zinc-100 text-zinc-550 border border-zinc-200/60 shadow-sm"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-mono font-bold w-4 text-center text-zinc-800">{item.quantity}</span>
                              <button 
                                onClick={() => updateCartItemQuantity(item.product.id, 1)}
                                className="p-1 rounded bg-white hover:bg-zinc-100 text-zinc-550 border border-zinc-200/60 shadow-sm"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            
                            <button
                              onClick={() => handleRemoveItem(item.product.id)}
                              className="text-[10px] text-zinc-450 hover:text-[#E30613] transition font-bold uppercase font-mono flex items-center gap-0.5"
                            >
                              <Trash2 className="w-3 h-3" />
                              Quitar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* THE REVOLUTIONARY ACTIVE IA SELLING COMPONENT (CROSS-SELLING CORE UNIQUE ADVANTAGE) */}
                <div 
                  className="bg-[#FDE7E8] border-l-4 border-[#E30613] rounded-r-xl p-4 relative overflow-hidden flex flex-col gap-3.5 shadow-sm"
                  id="ia_cross_selling_desk"
                >
                  {/* Neon pulsing glow */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-[#E30613]/5 rounded-full blur-xl" />
                  
                  {/* Title Bar */}
                  <div className="flex items-center justify-between border-b border-[#E30613]/10 pb-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-[#E30613] tracking-wider">
                      <Sparkles className="w-4 h-4 text-[#E30613] animate-pulse" />
                      <span>ASESOR AUTOTÉCNICO MOTORED IA</span>
                    </div>
                    <span className="text-[8px] bg-red-650/10 border border-[#E30613]/25 text-[#E30613] uppercase tracking-widest font-mono font-black px-2 py-0.5 rounded-sm">
                      Recomendación Activa
                    </span>
                  </div>

                  {/* Character speech flow and analysis loading */}
                  <div className="flex gap-3">
                    
                    {/* Retro Asesor Motored Avatar */}
                    <div className="w-11 h-11 rounded-full border-2 border-[#E30613] bg-white flex-shrink-0 flex items-center justify-center relative shadow-sm">
                      <span className="text-xl">👨‍🔧</span>
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border border-white rounded-full" />
                    </div>

                    <div className="bg-white/80 backdrop-blur-sm p-3 rounded-lg border border-[#E30613]/15 text-xs text-zinc-800 leading-relaxed relative flex-grow font-semibold">
                      <div className="absolute top-3 -left-1.5 w-3 h-3 bg-white/80 border-l border-b border-[#E30613]/15 rotate-45" />
                      
                      {aiLoading ? (
                        <div className="flex flex-col gap-2 py-1 select-none">
                          <p className="font-mono text-[9px] text-[#E30613] animate-pulse uppercase tracking-wider font-extrabold">
                            ⚙ Asesor Motored revisando estantes de compatibilidad...
                          </p>
                          <div className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-[#E30613] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-1.5 h-1.5 bg-[#E30613] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-1.5 h-1.5 bg-[#E30613] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                        </div>
                      ) : (
                        <p>{recommendationText}</p>
                      )}
                    </div>

                  </div>

                  {/* 1-Click Fast Recommendation Suggestion Block */}
                  {suggestedProduct && !aiLoading && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white border border-[#E30613]/25 p-3 rounded-xl flex items-center justify-between gap-3 group/item shadow-sm"
                      id="upsell_item_badge"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg bg-zinc-50 border border-zinc-200/60 flex items-center justify-center flex-shrink-0 shadow-inner">
                          <ProductIcon type={suggestedProduct.image} className="w-6 h-6 text-[#E30613]" />
                        </div>
                        <div>
                          <div className="text-[8px] uppercase font-mono tracking-widest font-black text-emerald-600 flex items-center gap-1 bg-emerald-50 px-1.5 py-0.5 rounded-sm w-fit">
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>Compatibilidad Certificada</span>
                          </div>
                          <h4 className="font-display font-black text-zinc-900 text-xs leading-snug group-hover/item:text-[#E30613] transition mt-1">
                            {suggestedProduct.name}
                          </h4>
                          <span className="text-xs font-black text-zinc-500 font-mono mt-0.5 block">
                            +${suggestedProduct.price.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddToCart(suggestedProduct, true)}
                        className="bg-[#E30613] hover:bg-red-700 active:scale-95 transition text-white px-3.5 py-2 rounded-lg font-display font-black text-[10px] uppercase tracking-wider flex-shrink-0 shadow-md shadow-[#E30613]/20"
                      >
                        Llevar Kit
                      </button>
                    </motion.div>
                  )}

                </div>

              </div>

              {/* Shopping Cart Summary and checkout actions */}
              <div className="p-5 bg-zinc-50 border-t border-zinc-200 space-y-4">
                
                <div className="space-y-2 text-xs text-zinc-500 font-mono font-bold">
                  <div className="flex justify-between">
                    <span>Subtotal de piezas en mostrador:</span>
                    <span className="text-zinc-900 text-sm font-black">${calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Costo de Moto-envío:</span>
                    <span className="text-emerald-600 font-black uppercase">PAGAS AL RECIBIR</span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200 pt-2 text-[#1A1A1A]">
                    <span className="font-display font-black uppercase text-xs">Gran Total Estimado:</span>
                    <span className="text-[#E30613] text-xl font-black">${calculateSubtotal().toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    disabled={cart.length === 0}
                    onClick={handleCheckoutWhatsApp}
                    className="w-full bg-[#E30613] hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition text-white py-4 rounded-xl font-display font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 border-b-2 border-red-900 shadow-lg shadow-[#E30613]/20"
                  >
                    <PhoneCall className="w-4 h-4" />
                    Enviar Pedido por WhatsApp S.V.
                  </button>

                  <button
                    disabled={cart.length === 0}
                    onClick={() => {
                      setPedidosYaOpen(true);
                      setCartOpen(false); // Close sidebar drawer so checkout is fully accessible on all devices
                    }}
                    className="w-full bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition text-white py-4 rounded-xl font-display font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 border-b-2 border-zinc-700 shadow-lg"
                    id="pedidos_ya_button"
                  >
                    <span className="text-sm">🛵</span>
                    Pagar Tarjeta / Retiro de Local
                    <span className="text-[9px] bg-[#E30052]/20 text-[#E30052] font-black border border-[#E30052]/30 px-1 py-0.5 rounded ml-1 animate-pulse">
                      ¡YA!
                    </span>
                  </button>

                  <p className="text-[10px] text-center text-zinc-400 font-bold font-mono uppercase tracking-wider leading-snug">
                    🇸🇻 Tu pedido se enviará al WhatsApp de Motored para que un motorista despachador se contacte contigo o pagá con tarjeta/retiro. ¡Salú!
                  </p>
                </div>

              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* FLOATING CHAT COMPONENT (ASESOR MOTORED CONVERSATIONAL DIALOG WITH ACTIVE USER) */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-4 right-4 w-[360px] sm:w-[400px] h-[500px] max-w-full bg-neutral-950 border border-neutral-800 rounded-lg shadow-2xl z-50 flex flex-col overflow-hidden"
            id="chat-console"
          >
            {/* Chat Header */}
            <div className="bg-neutral-900 p-3.5 border-b border-neutral-800 flex items-center justify-between">
              
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-full bg-neutral-950 border border-brand-red/40 flex items-center justify-center text-2xl">
                  👨‍🔧
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border border-neutral-900 rounded-full" />
                </div>
                <div>
                  <h3 className="font-display font-medium text-white text-sm flex items-center gap-1.5">
                    Asesor Motored IA
                    <span className="text-[8.5px] uppercase font-mono tracking-widest text-red-500 border border-red-900/30 px-1.5 bg-red-600/5 rounded-sm">
                      ASESOR
                    </span>
                  </h3>
                  <span className="block text-[10px] text-neutral-400 font-mono">Responde técnico y en tiempo real</span>
                </div>
              </div>

              <button
                onClick={() => setChatOpen(false)}
                className="p-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition duration-150"
              >
                <X className="w-4 h-4" />
              </button>

            </div>

            {/* Chat logs */}
            <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-neutral-950">
              
              {chatMessages.map(msg => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] rounded p-3 text-xs leading-relaxed space-y-1.5 ${
                    msg.sender === 'user' 
                      ? 'bg-neutral-800 text-white rounded-br-none border-b border-neutral-700/50' 
                      : 'bg-neutral-900 border border-neutral-800/80 text-neutral-200 rounded-bl-none'
                  }`}>
                    <p>{msg.text}</p>
                    
                    {/* Display compact direct recommendation attached to chatbot flow if mentioned */}
                    {msg.suggestedProduct && (
                      <div className="mt-2.5 pt-2 border-t border-neutral-800 flex items-center justify-between gap-2.5 bg-neutral-950 p-2.5 rounded border border-red-900/30">
                        <div className="flex items-center gap-1.5">
                          <ProductIcon type={msg.suggestedProduct.image} className="w-5 h-5 text-red-500 flex-shrink-0" />
                          <div className="text-left">
                            <h5 className="font-bold text-[10px] text-white line-clamp-1">{msg.suggestedProduct.name}</h5>
                            <span className="text-[9.5px] text-red-500 font-mono font-medium">${msg.suggestedProduct.price.toFixed(2)}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            if (msg.suggestedProduct) {
                              handleAddToCart(msg.suggestedProduct);
                              setChatOpen(false); // Focus on checkout
                            }
                          }}
                          className="bg-brand-red text-[9px] hover:bg-red-750 transition text-white font-bold py-1 px-2.5 uppercase tracking-wider rounded-sm flex-shrink-0"
                        >
                          Llevar
                        </button>
                      </div>
                    )}

                    <span className="block text-[9px] text-neutral-500 text-right uppercase tracking-wider font-mono">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {/* Thinking bubbles */}
              {chatTyping && (
                <div className="flex justify-start">
                  <div className="bg-neutral-900 border border-neutral-800/80 rounded rounded-bl-none p-3 text-xs text-neutral-400 font-mono uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span>Asesor Motored buscando compatibles...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Preset Helpful Quick-Answers chips (High Conversions!) */}
            <div className="px-3 py-2 border-t border-neutral-800 bg-neutral-900/50 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
              <button
                onClick={() => handleSendMessage(undefined, "Asesor Motored, ¿cómo sé si las pastillas Brembo son compatibles con mi camión?")}
                className="text-[10px] px-2.5 py-1 rounded bg-neutral-800 text-neutral-300 hover:text-white transition duration-150 border border-neutral-700"
              >
                ¿Pastillas Brembo son compatibles?
              </button>
              <button
                onClick={() => handleSendMessage(undefined, "¿Tienen envíos a San Miguel o Santa Ana?")}
                className="text-[10px] px-2.5 py-1 rounded bg-neutral-800 text-neutral-300 hover:text-white transition duration-150 border border-neutral-700"
              >
                ¿Envíos a San Miguel y Santa Ana?
              </button>
              <button
                onClick={() => handleSendMessage(undefined, "¿La garantía cubre cambios si el mecánico no la puede montar?")}
                className="text-[10px] px-2.5 py-1 rounded bg-neutral-800 text-neutral-300 hover:text-white transition duration-150 border border-neutral-700"
              >
                ¿Garantía cubre cambios?
              </button>
            </div>

            {/* Chat Footer send form */}
            <form 
              onSubmit={handleSendMessage}
              className="p-3 bg-neutral-900 border-t border-neutral-800 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Pregúntele al Asesor Motored..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-grow bg-neutral-950 border border-neutral-700 rounded px-2.5 p-1.5 text-xs text-white focus:outline-none focus:border-brand-red transition font-sans"
              />
              <button
                type="submit"
                className="p-2 bg-brand-red hover:bg-red-700 transition rounded text-white active:scale-95 flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOAT ACTION EXPANDED AI CHAT ICON WHEN SHUT */}
      {!chatOpen && (
        <div className="fixed bottom-5 right-5 z-40 group flex flex-col items-end gap-2">
          
          {/* Active Sales nudge bubble over widget */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 2 }}
            className="bg-brand-red text-white p-2.5 rounded-lg text-[10px] font-medium shadow-lg max-w-[200px] leading-tight flex items-start gap-1.5 select-none relative animate-bounce"
          >
            <span className="text-sm">👨‍🔧</span>
            <span>¿Tenés dudas con la compatibilidad? ¡Hablame aquí, jefe!</span>
            <div className="absolute right-3 -bottom-1 w-2.5 h-2.5 bg-brand-red rotate-45" />
          </motion.div>

          <button
            onClick={() => {
              setChatOpen(true);
              setHasNewChatAlert(false);
            }}
            className="w-12 h-12 rounded-full bg-brand-red hover:bg-neutral-900 hover:border hover:border-brand-red text-white flex items-center justify-center glow-red hover:glow-red-strong active:scale-95 transition-all duration-200"
            id="floating_chat_circle"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* CART ABANDONMENT WARNING MODAL */}
      <AnimatePresence>
        {showExitWarning && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            
            {/* Modal glass backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExitWarning(false)}
              className="absolute inset-0 bg-black"
            />

            {/* Modal Card content */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-neutral-900 border border-brand-red/40 max-w-sm w-full rounded-md p-5 text-center relative z-10 space-y-4 shadow-2xl"
              id="exit_warning_modal"
            >
              <div className="w-12 h-12 rounded-full bg-red-650/40 border border-brand-red/50 flex items-center justify-center mx-auto text-3xl">
                👨‍🔧
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display font-bold text-white text-base">
                  ¡Epale jefe! ¿No le urge arreglar su máquina?
                </h3>
                <p className="text-neutral-400 text-xs leading-relaxed">
                  Evite que se le arruine el motor a media cuesta de Los Chorros o en la carretera de Oro. Chatee un ratito conmigo y certifiquemos que se lleva cabal el kit correcto para su camión. El envío a todo El Salvador es garantizado.
                </p>
              </div>

              {/* Call to action panel */}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => {
                    setShowExitWarning(false);
                    setCartOpen(false); // closes cart
                  }}
                  className="w-full py-2 border border-neutral-700 bg-neutral-800 hover:bg-neutral-750 font-mono text-[11px] font-semibold rounded text-neutral-400 hover:text-white transition"
                >
                  Regresar a la tienda
                </button>
                <button
                  onClick={() => {
                    setShowExitWarning(false);
                    setChatOpen(true); // switch directly to conversations
                    setCartOpen(false); // closes cart as transition
                  }}
                  className="w-full py-2 bg-brand-red hover:bg-red-750 transition font-display text-xs font-bold rounded text-white tracking-wide"
                >
                  Consultar compatible con Asesor Motored IA
                </button>
              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

      {/* PEDIDOS YA STYLE CHECKOUT MODAL */}
      <AnimatePresence>
        {pedidosYaOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => !isProcessingOrder && setPedidosYaOpen(false)}
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white text-zinc-900 border border-zinc-200 max-w-2xl w-full rounded-2xl shadow-2xl relative z-10 overflow-hidden flex flex-col my-8 max-h-[90vh]"
              id="pedidos_ya_checkout_modal"
            >
              {/* Modal Header */}
              <div className="bg-[#E30052] p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-lg">
                    🛵
                  </div>
                  <div>
                    <h3 className="font-display font-black text-sm tracking-wide uppercase text-white">
                      Motored ¡YA! • Checkout Rápido
                    </h3>
                    <p className="text-[10px] text-pink-100 font-mono font-bold uppercase tracking-wider">
                      Paga en línea o retirá de inmediato del local
                    </p>
                  </div>
                </div>
                <button
                  disabled={isProcessingOrder}
                  onClick={() => setPedidosYaOpen(false)}
                  className="p-1 rounded-full bg-white/10 hover:bg-white/25 text-white transition disabled:opacity-30 border-none"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Inner Form content */}
              <form onSubmit={handleCheckoutPedidosYaSubmit} className="flex-grow overflow-y-auto p-5 sm:p-6 space-y-6">
                
                {/* Step 1: Delivery Mode selection */}
                <div className="space-y-3">
                  <label className="text-xs uppercase tracking-widest font-mono font-black text-zinc-500 block">
                    1. Método de Recepción de Piezas
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutDeliveryType('domicilio');
                        setCheckoutPaymentMethod('tarjeta');
                      }}
                      className={`p-3.5 rounded-xl border-2 transition text-left relative flex flex-col gap-1.5 ${
                        checkoutDeliveryType === 'domicilio'
                          ? 'border-[#E30052] bg-pink-50/50 text-zinc-900 shadow-sm ring-1 ring-[#E30052]/20'
                          : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black font-display uppercase tracking-wide text-zinc-900">🛵 Moto-Envío</span>
                        {checkoutDeliveryType === 'domicilio' && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#E30052]" />
                        )}
                      </div>
                      <p className="text-[10.5px] font-mono text-zinc-500 leading-tight">
                        Entregado por Repartidor en 45-60 min. Costo: $3.99
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutDeliveryType('retiro');
                        setCheckoutPaymentMethod('contra_entrega'); // Default for pickup is cash/payment in store
                      }}
                      className={`p-3.5 rounded-xl border-2 transition text-left relative flex flex-col gap-1.5 ${
                        checkoutDeliveryType === 'retiro'
                           ? 'border-[#E30052] bg-pink-50/50 text-zinc-900 shadow-sm ring-1 ring-[#E30052]/20'
                           : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black font-display uppercase tracking-wide text-zinc-900">🏢 Retiro Local</span>
                        {checkoutDeliveryType === 'retiro' && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#E30052]" />
                        )}
                      </div>
                      <p className="text-[10.5px] font-mono text-zinc-500 leading-tight">
                        ¡Cero esperas! En sucursal de El Salvador. Costo: Gratis
                      </p>
                    </button>
                  </div>
                </div>

                {/* Step 2: Customer Data Info Form */}
                <div className="space-y-3">
                  <label className="text-xs uppercase tracking-widest font-mono font-black text-zinc-500 block">
                    2. Datos del Cliente
                  </label>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="block text-[10.5px] font-black uppercase text-zinc-600 font-mono">Nombre Completo</span>
                      <input
                        type="text"
                        required
                        value={checkoutName}
                        onChange={(e) => setCheckoutName(e.target.value)}
                        placeholder="Ej. Kevin Mejia"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 text-xs font-semibold focus:ring-2 focus:ring-[#E30052]/20 focus:border-[#E30052] outline-none text-zinc-800"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="block text-[10.5px] font-black uppercase text-zinc-600 font-mono">Celular o WhatsApp (🇸🇻 +503)</span>
                      <input
                        type="tel"
                        required
                        value={checkoutPhone}
                        onChange={(e) => setCheckoutPhone(e.target.value.replace(/[^\d+]/g, ''))}
                        placeholder="Ej. 7000-0000"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 text-xs font-bold focus:ring-2 focus:ring-[#E30052]/20 focus:border-[#E30052] outline-none text-zinc-800"
                      />
                    </div>
                  </div>

                  {/* Conditional Field: Address if Delivery to Home selected */}
                  {checkoutDeliveryType === 'domicilio' ? (
                    <div className="space-y-1 pt-1">
                      <span className="block text-[10.5px] font-black uppercase text-zinc-600 font-mono">Dirección Exacta de Envío</span>
                      <textarea
                        required
                        value={checkoutAddress}
                        onChange={(e) => setCheckoutAddress(e.target.value)}
                        rows={2}
                        placeholder="Residencial, Block/Senda, Número de Casa, Municipio o Departamento, El Salvador"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 text-xs font-medium focus:ring-2 focus:ring-[#E30052]/20 focus:border-[#E30052] outline-none resize-none leading-relaxed text-zinc-800"
                      />
                    </div>
                  ) : (
                    /* Conditional Field: Store Branch Picker if Store Pickup selected */
                    <div className="space-y-1 pt-1">
                      <span className="block text-[10.5px] font-black uppercase text-zinc-600 font-mono">Seleccione sucursal de retiro</span>
                      <select
                        value={checkoutBranch}
                        onChange={(e) => setCheckoutBranch(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 text-xs font-black focus:ring-2 focus:ring-[#E30052]/20 focus:border-[#E30052] outline-none text-zinc-800"
                      >
                        <option value="sansalvador_centro">San Salvador Centro (Calle Rubén Darío, Edificio Motored)</option>
                        <option value="tecla">Santa Tecla (Bulevar Sur, contiguo a gasolinera Puma)</option>
                        <option value="santaana">Santa Ana (Bypas a Metapán, frente a redondel)</option>
                        <option value="miguel">San Miguel (Centro de repuestos, Avenida Roosevelt)</option>
                      </select>
                      <p className="text-[10px] text-zinc-500 font-mono mt-1 font-bold">
                        * Se le notificará a su WhatsApp cuando el asesor de mostrador tenga listo el empaque para retirar.
                      </p>
                    </div>
                  )}
                </div>

                {/* Step 3: Payment Method Method select */}
                <div className="space-y-3">
                  <label className="text-xs uppercase tracking-widest font-mono font-black text-zinc-500 block">
                    3. Forma de Pago
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutPaymentMethod('tarjeta')}
                      className={`p-3 rounded-lg border-2 transition flex items-center justify-center gap-2 ${
                        checkoutPaymentMethod === 'tarjeta'
                          ? 'border-[#E30052] bg-pink-50/30 text-zinc-900 font-black'
                          : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 font-medium'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-[#E30052]" />
                      <span className="text-xs uppercase tracking-wider font-display">Pagar con Tarjeta</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCheckoutPaymentMethod('contra_entrega')}
                      className={`p-3 rounded-lg border-2 transition flex items-center justify-center gap-2 ${
                        checkoutPaymentMethod === 'contra_entrega'
                          ? 'border-[#E30052] bg-pink-50/30 text-zinc-900 font-black'
                          : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 font-medium'
                      }`}
                    >
                      <Store className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs uppercase tracking-wider font-display">
                        {checkoutDeliveryType === 'domicilio' ? 'Contra Entrega' : 'Pago en Sucursal'}
                      </span>
                    </button>
                  </div>

                  {/* Conditionally Show Interactive Simulated Credit Card form & preview */}
                  {checkoutPaymentMethod === 'tarjeta' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-4 pt-3 border-t border-zinc-100"
                    >
                      {/* Gorgeous Interactive Card Preview mockup */}
                      <div className="w-full max-w-sm mx-auto h-44 rounded-2xl relative overflow-hidden text-white shadow-lg bg-gradient-to-br from-[#1E2022] via-[#2F3235] to-[#121314] p-5 flex flex-col justify-between select-none">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] uppercase font-mono tracking-widest text-[#E30052] font-black">Motored Premium Pay</span>
                            {/* Chip graphic */}
                            <div className="w-8 h-6 rounded bg-gradient-to-r from-amber-300 to-amber-100 opacity-80 mt-2 border border-amber-400 relative overflow-hidden">
                              <div className="absolute inset-y-0 left-1/2 w-[1px] bg-amber-600" />
                              <div className="absolute inset-x-0 top-1/2 h-[1px] bg-amber-600" />
                            </div>
                          </div>
                          {/* Brand Logo based on format */}
                          <div className="text-right">
                            {checkoutCardNumber.startsWith('4') ? (
                              <span className="text-xl font-bold font-mono tracking-tighter italic text-sky-400">VISA</span>
                            ) : checkoutCardNumber.startsWith('5') ? (
                              <span className="text-xl font-bold font-mono tracking-tighter italic text-orange-400">MC</span>
                            ) : (
                              <span className="text-base font-black font-display text-zinc-400">CREDIT</span>
                            )}
                          </div>
                        </div>

                        {/* Card typed Number */}
                        <div className="my-2 text-center text-lg sm:text-xl font-mono font-bold tracking-widest text-zinc-100">
                          {checkoutCardNumber || "•••• •••• •••• ••••"}
                        </div>

                        {/* Card Holder and expiration info */}
                        <div className="flex justify-between items-end">
                          <div className="max-w-[70%]">
                            <span className="block text-[8px] uppercase font-mono tracking-widest text-zinc-500">Titular de Tarjeta</span>
                            <span className="text-xs font-bold font-mono uppercase tracking-wide block truncate">
                              {checkoutCardName || "Kevin Mejia"}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="block text-[8px] uppercase font-mono tracking-widest text-zinc-500">Vence</span>
                            <span className="text-xs font-bold font-mono block">
                              {checkoutCardExpiry || "MM/YY"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Inputs Form */}
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <span className="block text-[10px] font-black uppercase text-zinc-600 font-mono">Nombre del Titular</span>
                          <input
                            type="text"
                            required={checkoutPaymentMethod === 'tarjeta'}
                            value={checkoutCardName}
                            onChange={(e) => setCheckoutCardName(e.target.value)}
                            placeholder="Como aparece en la tarjeta"
                            className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs font-black uppercase focus:ring-2 focus:ring-[#E30052]/20 focus:border-[#E30052] outline-none text-zinc-850"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2 space-y-1">
                            <span className="block text-[10px] font-black uppercase text-zinc-600 font-mono font-bold">Número de Tarjeta</span>
                            <input
                              type="text"
                              required={checkoutPaymentMethod === 'tarjeta'}
                              value={checkoutCardNumber}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, 16);
                                const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
                                setCheckoutCardNumber(formatted);
                              }}
                              placeholder="4000 1234 5678 9010"
                              className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs font-mono font-bold focus:ring-2 focus:ring-[#E30052]/20 focus:border-[#E30052] outline-none text-zinc-850"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2 sm:col-span-1">
                            <div className="space-y-1">
                              <span className="block text-[10px] font-black uppercase text-zinc-600 font-mono">Expiración</span>
                              <input
                                type="text"
                                required={checkoutPaymentMethod === 'tarjeta'}
                                value={checkoutCardExpiry}
                                onChange={(e) => {
                                  const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                                  let formatted = val;
                                  if (val.length > 2) {
                                    formatted = val.slice(0, 2) + '/' + val.slice(2);
                                  }
                                  setCheckoutCardExpiry(formatted);
                                }}
                                placeholder="MM/YY"
                                className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs font-mono font-bold text-center focus:ring-2 focus:ring-[#E30052]/20 focus:border-[#E30052] outline-none text-zinc-850"
                              />
                            </div>

                            <div className="space-y-1">
                              <span className="block text-[10px] font-black uppercase text-zinc-600 font-mono">CVC</span>
                              <input
                                type="password"
                                required={checkoutPaymentMethod === 'tarjeta'}
                                value={checkoutCardCVC}
                                onChange={(e) => setCheckoutCardCVC(e.target.value.replace(/\D/g, '').slice(0, 3))}
                                placeholder="•••"
                                className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-xs font-mono font-bold text-center focus:ring-2 focus:ring-[#E30052]/20 focus:border-[#E30052] outline-none text-zinc-850"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Compact Checkout Order totals breakdown summary */}
                <div className="bg-zinc-100 p-4 rounded-xl space-y-2 text-xs text-zinc-500 font-mono border border-zinc-200 font-bold">
                  <div className="flex justify-between">
                    <span>Costo total productos ({cart.length} ref.):</span>
                    <span className="text-zinc-900">${calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Costo por Tipo de Entrega:</span>
                    <span className="text-zinc-900">
                      {checkoutDeliveryType === 'domicilio' ? '+$3.99' : 'Gratis'}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-300 pt-2 text-[#1A1A1A]">
                    <span className="font-display font-black uppercase text-xs">A pagar total:</span>
                    <span className="text-[#E30052] text-lg font-black">
                      ${(calculateSubtotal() + (checkoutDeliveryType === 'domicilio' ? 3.99 : 0.00)).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Checkout Form Actions */}
                <div className="pt-2">
                  <button
                    disabled={isProcessingOrder}
                    type="submit"
                    className="w-full bg-[#E30052] hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-display font-black py-4 rounded-xl uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-[#E30052]/20 border-b-2 border-pink-900 transition active:scale-95"
                  >
                    {isProcessingOrder ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        Procesando transacción de pago seguro...
                      </>
                    ) : (
                      <>
                        <span>🛒</span>
                        {checkoutDeliveryType === 'domicilio' ? 'Confirmar y Pagar Domicilio' : 'Confirmar Retiro en Sucursal'}
                      </>
                    )}
                  </button>
                  <p className="text-[9.5px] text-zinc-400 mt-2 text-center font-mono leading-relaxed">
                    🔒 En Motored El Salvador tus transacciones se encriptan con sistema seguro SSL de 256 bits mediante gateway certificado de cobro.
                  </p>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SUCCESS ORDER RECEIPT OVERLAY */}
      <AnimatePresence>
        {orderReceipt && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto bg-black/90 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white text-zinc-900 max-w-md w-full rounded-2xl shadow-3xl overflow-hidden relative border border-zinc-200"
              id="order_receipt_modal"
            >
              {/* Receipt Green Header banner */}
              <div className="bg-emerald-600 p-6 text-white text-center relative">
                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3 text-3xl">
                  🚀
                </div>
                <h3 className="font-display font-black text-lg uppercase tracking-wide text-white">
                  ¡Pedido Recibido!
                </h3>
                <p className="text-emerald-100 text-xs font-mono font-bold mt-1 uppercase tracking-widest">
                  Código: {orderReceipt.orderId}
                </p>
              </div>

              {/* Printable Cash Slip lookalike details */}
              <div className="p-5 space-y-4 text-zinc-900">
                
                <div className="border-b border-dashed border-zinc-300 pb-3 space-y-1 text-center">
                  <h4 className="font-display font-black text-zinc-805 text-xs uppercase">
                    MOTORED EL SALVADOR S.A. DE C.V.
                  </h4>
                  <span className="block text-[9.5px] font-mono text-zinc-400 uppercase tracking-wider font-bold">
                    El mostrador de repuestos número uno del país
                  </span>
                  <span className="block text-[9.5px] font-mono text-zinc-400 font-bold">
                    FECHA: {orderReceipt.date}
                  </span>
                </div>

                {/* Shipping / Pickup summary details */}
                <div className="space-y-1.5 text-xs text-zinc-600 font-bold font-mono">
                  <div className="flex justify-between border-b border-zinc-100 pb-1.5">
                    <span>Cliente:</span>
                    <span className="text-zinc-900 uppercase font-black">{orderReceipt.name}</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-100 pb-1.5">
                    <span>Contacto:</span>
                    <span className="text-zinc-900">{orderReceipt.phone}</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-100 pb-1.5">
                    <span>Tipo entrega:</span>
                    <span className="text-zinc-900 uppercase font-black">
                      {orderReceipt.deliveryType === 'domicilio' ? '🛵 MOTO-REPARTIDOR' : '🏢 RETIRO SUCURSAL'}
                    </span>
                  </div>

                  {orderReceipt.deliveryType === 'domicilio' ? (
                    <div className="flex flex-col gap-1 border-b border-zinc-100 pb-1.5">
                      <span>Dirección del envío:</span>
                      <span className="text-zinc-900 text-[10.5px] bg-zinc-50 p-2 font-medium rounded border border-zinc-150 leading-relaxed font-sans uppercase">
                        {orderReceipt.address}
                      </span>
                    </div>
                  ) : (
                    <div className="flex justify-between border-b border-zinc-100 pb-1.5">
                      <span>Sucursal retiro:</span>
                      <span className="text-zinc-900 text-[10.5px] uppercase font-black text-right max-w-[60%]">
                        {orderReceipt.branch}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between border-b border-zinc-100 pb-1.5">
                    <span>Forma Pago:</span>
                    <span className="text-zinc-900 font-black uppercase">
                      {orderReceipt.paymentMethod === 'tarjeta' ? `💳 Tarjeta (Terminada en ${orderReceipt.cardLast4})` : '💵 Pago contra entrega'}
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="bg-zinc-50 rounded-lg p-3 border border-zinc-200">
                  <span className="block text-[10px] font-black uppercase font-mono tracking-widest text-zinc-400 mb-2">
                    Piezas para despachar:
                  </span>
                  <div className="space-y-1.5 font-mono text-xs font-bold divide-y divide-zinc-100">
                    {orderReceipt.items.map((i: any, idx: number) => (
                      <div key={idx} className="flex justify-between pt-1.5 first:pt-0">
                        <span className="text-zinc-700 max-w-[70%] text-[11px] truncate">
                          {i.name} <span className="text-zinc-400">x{i.qty}</span>
                        </span>
                        <span className="text-zinc-900">${(i.price * i.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Checkout Summary Total */}
                <div className="space-y-1 text-xs text-zinc-500 font-mono font-bold text-right pt-1">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="text-zinc-900">${orderReceipt.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Costo Envío:</span>
                    <span className="text-zinc-900">${orderReceipt.deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-zinc-300 pt-2 text-[#1A1A1A]">
                    <span className="font-display font-black uppercase text-xs">Total Facturado SV:</span>
                    <span className="text-[#E30052] text-xl font-black">${orderReceipt.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="space-y-2 pt-3">
                  <button
                    onClick={() => {
                      // Trigger custom invoice WhatsApp transmission
                      const itemText = orderReceipt.items.map((i: any) => `- ${i.name} (x${i.qty}) - $${(i.price * i.qty).toFixed(2)}`).join('\n');
                      const deliveryInfo = orderReceipt.deliveryType === 'domicilio' 
                        ? `🛵 Envío a domicilio:\n  Dirección: ${orderReceipt.address}\n  Moto-repartidor: Recibe en 45-60 min` 
                        : `🏢 Retiro en tienda:\n  Sucursal seleccionada: ${orderReceipt.branch}`;
                      
                      const msg = `¡Hola Motored El Salvador! 🇸🇻⚙️\n\nAquí tengo la confirmación de mi pedido seguro *${orderReceipt.orderId}*:\n\n*CLIENTE:*\n- Nombre: ${orderReceipt.name}\n- Teléfono: ${orderReceipt.phone}\n\n*PRODUCTOS:*\n${itemText}\n\n*FORMA DE PAGO:*\n- ${orderReceipt.paymentMethod === 'tarjeta' ? `💳 Tarjeta de Crédito/Débito (Terminada en ${orderReceipt.cardLast4})` : `💵 Pago Contra Entrega (Efectivo/POS)`}\n\n*ENTREGA:*\n${deliveryInfo}\n\n*TOTAL DEL PEDIDO:*\n- Subtotal: $${orderReceipt.subtotal.toFixed(2)}\n- Envío: $${orderReceipt.deliveryFee.toFixed(2)}\n- *TOTAL GENERAL: $${orderReceipt.total.toFixed(2)}*\n\n¡Gracias por procesar mi pedido de toque!`;
                      
                      const encoded = encodeURIComponent(msg);
                      window.open(`https://wa.me/50370000000?text=${encoded}`, '_blank');
                    }}
                    className="w-full bg-[#128C7E] hover:bg-[#075E54] active:scale-95 transition text-white py-3 rounded-xl font-display font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 border-b-2 border-emerald-950 shadow-md"
                  >
                    <PhoneCall className="w-4 h-4 text-white" />
                    Enviar Copia por WhatsApp
                  </button>

                  <button
                    onClick={() => setOrderReceipt(null)}
                    className="w-full bg-zinc-100 hover:bg-zinc-200 transition text-zinc-700 py-2.5 rounded-xl text-center font-mono text-xs font-bold"
                  >
                    Seguir Comprando en Mostrador
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
