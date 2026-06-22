import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Coffee, 
  Layers, 
  Sparkles, 
  ShoppingBag, 
  Calculator, 
  Send, 
  ArrowRight, 
  Star, 
  Bot, 
  User, 
  Check, 
  RotateCcw, 
  FileText, 
  Boxes, 
  Store, 
  Briefcase, 
  Info,
  MapPin,
  Clock,
  ThumbsUp,
  X,
  Plus
} from "lucide-react";
import { 
  PRODUCTS, 
  GLAZE_OPTIONS, 
  PACKAGING_OPTIONS, 
  REVIEWS, 
  Product, 
  GlazeOption, 
  PackagingOption 
} from "./data";

export default function App() {
  // Navigation / Tabs state
  const [activeTab, setActiveTab] = useState<"home" | "catalog" | "souvenir" | "ai-helper">("home");

  // Product Catalog states
  const [filterCategory, setFilterCategory] = useState<"all" | "pottery" | "coffee">("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Souvenir Customizer states
  const [customBaseItem, setCustomBaseItem] = useState<Product>(PRODUCTS[0]); // Saka Mug
  const [customGlaze, setCustomGlaze] = useState<GlazeOption>(GLAZE_OPTIONS[0]);
  const [customPackaging, setCustomPackaging] = useState<PackagingOption>(PACKAGING_OPTIONS[0]);
  const [customEngraving, setCustomEngraving] = useState<string>("Arana & Co");
  const [customQuantity, setCustomQuantity] = useState<number>(50);

  // AI Chat states
  const [chatMode, setChatMode] = useState<"buyer" | "partner">("buyer");
  const [chatInput, setChatInput] = useState<string>("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "model"; content: string; mode: "buyer" | "partner" }>>([
    {
      role: "model",
      content: "Selamat datang di Arana Nusantara. Saya adalah Pramuniaga AI sekaligus Sommelier Coffee/Clay Anda. Mari temukan kombinasi cangkir buatan tangan terindah atau konsultasikan hampers pernikahan kustom dalam aneka budget!",
      mode: "buyer"
    }
  ]);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAiLoading]);

  // Bulk pricing calculations
  const calculatePricing = () => {
    const basePrice = customBaseItem.price;
    const glazeSurcharge = 
      customGlaze.id === "gz-terracotta" ? 0 : 
      customGlaze.id === "gz-emerald" ? 15000 : 
      customGlaze.id === "gz-cobalt" ? 12000 : 8000;
      
    const engravingSurcharge = customEngraving.trim() !== "" ? 4000 : 0;
    const packagingPrice = customPackaging.pricePerUnit;
    
    const costPerUnitBeforeDiscount = basePrice + glazeSurcharge + engravingSurcharge + packagingPrice;
    
    // Bulk discount tiers
    let discountPercent = 0;
    if (customQuantity > 250) {
      discountPercent = 22;
    } else if (customQuantity > 100) {
      discountPercent = 15;
    } else if (customQuantity > 50) {
      discountPercent = 10;
    } else if (customQuantity > 20) {
      discountPercent = 5;
    }
    
    const discountAmount = Math.round(costPerUnitBeforeDiscount * (discountPercent / 100));
    const costPerUnitAfterDiscount = costPerUnitBeforeDiscount - discountAmount;
    const totalPrice = costPerUnitAfterDiscount * customQuantity;
    
    // Crafting duration estimate
    let durationDays = 14;
    if (customQuantity > 300) {
      durationDays = 35;
    } else if (customQuantity > 150) {
      durationDays = 25;
    } else if (customQuantity > 50) {
      durationDays = 18;
    }

    // Weight estimate (in Kg)
    const weightPerUnit = customBaseItem.id.includes("teapot") ? 1.2 : 0.45;
    const totalWeightKg = parseFloat((weightPerUnit * customQuantity).toFixed(1));

    return {
      pricePerUnitRaw: costPerUnitBeforeDiscount,
      discountPercent,
      discountPerUnit: discountAmount,
      pricePerUnitFinal: costPerUnitAfterDiscount,
      totalPrice,
      durationDays,
      totalWeightKg
    };
  };

  const pricing = calculatePricing();

  // Trigger Chat with pre-filled recommendation request or custom souvenir prompt
  const handleConsultSouvenirConcept = () => {
    const prompt = 
      `Halo! Saya tertarik memesan suvenir Arana Nusantara kustom:\n` +
      `- Item Dasar: ${customBaseItem.name}\n` +
      `- Lapisan Glaze: ${customGlaze.name}\n` +
      `- Kemasan: ${customPackaging.name}\n` +
      `- Ukiran Nama: "${customEngraving}"\n` +
      `- Jumlah Pesanan: ${customQuantity} buah\n\n` +
      `Boleh tolong analisis konsep suvenir ini? Berikan kelebihan estetika glaze ini, nilai filosofisnya, serta rekomendasikan kopi pendamping (${PRODUCTS.filter(p => p.category === "coffee").map(p => p.name).join(", ")}) yang paling cocok disajikan dengan mug/alat penyeduh ini untuk disertakan sebagai paket hampers kustom!`;

    setChatMode("buyer");
    setActiveTab("ai-helper");
    
    // Prepopulate message structure and trigger handleSend with custom prompt
    setMessages(prev => [
      ...prev,
      { role: "user", content: prompt, mode: "buyer" }
    ]);
    
    triggerGeminiCall(prompt, [
      ...messages,
      { role: "user", content: prompt, mode: "buyer" }
    ], "buyer");
  };

  // Predefined quick chips for chat interaction
  const QUICK_PROMPTS = {
    buyer: [
      {
        label: "Rekomendasi Hampers < Rp200rb",
        text: "Tolong buatkan konsep hampers pernikahan kustom perpaduan kopi Nusantara dan cangkir tanah liat dengan budget di bawah Rp200.000 per hampers."
      },
      {
        label: "Tips Perawatan Keramik Kasongan",
        text: "Bagaimana cara merawat mug keramik dengan glazur retak seribu (Lembah Emerald) agar awet dan aman dipakai sehari-hari?"
      },
      {
        label: "Rasa Kopi untuk Mug Terracotta",
        text: "Kopi single-origin mana yang rasa rempah/chocolate-nya paling bersinar saat dinikmati dari Mug Terracotta murni?"
      }
    ],
    partner: [
      {
        label: "Ide Branding & Filosofi Kemasan",
        text: "Saya punya produk tenun ikat lokal khas daerah. Tolong bantu rancang ide filosofi kemasan modern ramah lingkungan mirip Besek Pandan milik Arana."
      },
      {
        label: "Strategi Naik Kelas UMKM Kriya",
        text: "Bagaimana strategi awal bagi pengrajin keramik tradisional pedesaan untuk menembus pasar kafe urban modern dan meningkatkan harga jual hingga 3 kali lipat?"
      },
      {
        label: "Tulis Deskripsi Produk AI",
        text: "Buatkan draft deskripsi produk bernuansa puitis khas Indonesia untuk produk kerajinan tas kulit handmade ramah lingkungan."
      }
    ]
  };

  const handleQuickPromptClick = (text: string) => {
    setChatInput("");
    setMessages(prev => [
      ...prev,
      { role: "user", content: text, mode: chatMode }
    ]);
    triggerGeminiCall(text, [
      ...messages,
      { role: "user", content: text, mode: chatMode }
    ], chatMode);
  };

  // Call server-side Gemini endpoint
  const triggerGeminiCall = async (userMsg: string, currentHistory: any[], currentMode: "buyer" | "partner") => {
    setIsAiLoading(true);
    try {
      // Map history to server schema
      const mappedHistory = currentHistory
        .slice(0, -1) // Excluding the absolute last message we just put
        .filter(m => m.mode === currentMode)
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const res = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: mappedHistory,
          mode: currentMode
        })
      });

      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [
          ...prev,
          { role: "model", content: data.reply, mode: currentMode }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          { 
            role: "model", 
            content: `Maaf, terjadi gangguan teknis: ${data.error || "Gagal menghubungi asisten"}. Mohon coba sesaat lagi.`, 
            mode: currentMode 
          }
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { 
          role: "model", 
          content: "Mohon maaf, koneksi terputus. Pastikan server dev berjalan dengan baik.", 
          mode: currentMode 
        }
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const textMsg = chatInput;
    setChatInput("");
    
    const newMsgObj = { role: "user" as const, content: textMsg, mode: chatMode };
    const updatedMessages = [...messages, newMsgObj];
    setMessages(updatedMessages);

    triggerGeminiCall(textMsg, updatedMessages, chatMode);
  };

  // Toggle Chat mode between Customer (Buyer) and Owner Partner (UMKM Helper)
  const handleChatModeToggle = (mode: "buyer" | "partner") => {
    setChatMode(mode);
    // Add default welcoming text depending on mode if history for that mode is empty
    const hasModeHistory = messages.some(m => m.mode === mode);
    if (!hasModeHistory) {
      if (mode === "partner") {
        setMessages(prev => [
          ...prev,
          {
            role: "model",
            content: "Halo Rekan Pegiat UMKM Nusantara! Saya adalah Konsultan Mitra Arana. Di sini kita bebas berdiskusi perihal strategi branding lokal, kalkulasi harga produk yang sehat, pendaftaran NIB/PIRT, atau menyusun strategi kemasan bersahaja. Silakan ceritakan produk UMKM Anda!",
            mode: "partner"
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            role: "model",
            content: "Halo Pencinta Kopi & Keramik Nusantara! Ada yang bisa saya bantu terkait filosofi produk kita, mencocokkan mug dengan seduhan kopi terbaik, atau merancang suvenir acara spesial Anda?",
            mode: "buyer"
          }
        ]);
      }
    }
  };

  // Format IDR helper
  const formIDR = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  };

  return (
    <div id="arana-app" className="min-h-screen bg-brand-cream text-brand-green selection:bg-brand-orange selection:text-white flex flex-col font-sans transition-colors duration-300">
      
      {/* HEADER NAVBAR */}
      <header id="nav-header" className="sticky top-0 z-40 bg-brand-cream/90 backdrop-blur-md border-b border-brand-green/10 px-4 py-3 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("home")}>
              <div className="bg-brand-green text-brand-cream p-2.5 rounded-full flex items-center justify-center shadow-md">
                <Coffee className="w-5 h-5 flex-shrink-0" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-brand-green uppercase flex items-center gap-1.5">
                  Arana <span className="text-brand-orange">Nusantara</span>
                </h1>
                <p className="text-[10px] font-medium tracking-widest text-brand-orange uppercase">Studio Kriya & Kopi Khas Bumi</p>
              </div>
            </div>
            {/* Quick badges */}
            <span className="md:hidden text-[10px] bg-brand-green/10 text-brand-green font-semibold py-1 px-2.5 rounded-full border border-brand-green/20">
              UMKM Binaan Yogya
            </span>
          </div>

          <nav id="nav-links" className="flex items-center justify-center gap-1.5 sm:gap-4 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <button
              id="btn-nav-home"
              onClick={() => setActiveTab("home")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 flex-shrink-0 ${
                activeTab === "home" 
                  ? "bg-brand-green text-brand-cream shadow-sm" 
                  : "text-brand-green/80 hover:bg-brand-green/5 hover:text-brand-green"
              }`}
            >
              Beranda
            </button>
            <button
              id="btn-nav-catalog"
              onClick={() => setActiveTab("catalog")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 flex-shrink-0 ${
                activeTab === "catalog" 
                  ? "bg-brand-green text-brand-cream shadow-sm" 
                  : "text-brand-green/80 hover:bg-brand-green/5 hover:text-brand-green"
              }`}
            >
              Katalog Artisan
            </button>
            <button
              id="btn-nav-souvenir"
              onClick={() => setActiveTab("souvenir")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 flex-shrink-0 ${
                activeTab === "souvenir" 
                  ? "bg-brand-green text-brand-cream shadow-sm" 
                  : "text-brand-green/80 hover:bg-brand-green/5 hover:text-brand-green"
              }`}
            >
              Kustomisasi Suvenir
            </button>
            <button
              id="btn-nav-ai"
              onClick={() => setActiveTab("ai-helper")}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300 flex-shrink-0 flex items-center gap-1.5 ${
                activeTab === "ai-helper" 
                  ? "bg-brand-orange text-brand-cream shadow-md" 
                  : "bg-brand-orange/10 text-brand-orange hover:bg-brand-orange/20"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Konsultan AI
            </button>
          </nav>
        </div>
      </header>

      {/* FLOATING ACTION NOTIFICATION TO DISCOVER THE AI CONSULTANT */}
      <div className="bg-brand-green-light text-brand-cream px-4 py-2 text-center text-xs md:text-sm shadow-sm flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 text-brand-orange animate-bounce" />
        <span>Rancang hampers impianmu & tanyakan kelayakannya ke AI dalam tab <strong>Konsultan AI Kami</strong>!</span>
        <button 
          onClick={() => setActiveTab("ai-helper")} 
          className="underline font-bold text-brand-orange ml-1 hover:text-white transition-all"
        >
          Coba Sekarang &rarr;
        </button>
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-8">
        
        {/* TAB 1: BERANDA (HOME) */}
        {activeTab === "home" && (
          <div id="section-home" className="space-y-16 py-4">
            
            {/* HERO SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-6">
                <span className="text-xs font-bold tracking-widest text-brand-orange uppercase bg-brand-orange/10 px-3 py-1.5 rounded-full border border-brand-orange/20 inline-block">
                  Pelopor Penggabungan Kriya & Kopi Nusantara
                </span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-display leading-[1.1] text-brand-green tracking-tight">
                  Seni <span className="font-serif italic text-brand-orange font-normal">Tanah Liat</span> &amp; Seduhan Biji Kopi Khas Bumi
                </h1>
                <p className="text-base sm:text-lg text-brand-green/80 leading-relaxed font-sans max-w-xl">
                  Selamat datang di Arana Nusantara. Kami memadukan cangkir &amp; alat seduh keramik stoneware buatan tangan artisan lokal, dengan biji kopi premium hasil budidaya langsung petani pegunungan Indonesia. Mengangkat nilai luhur lingkungan dan seni budaya modern.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button 
                    onClick={() => setActiveTab("souvenir")}
                    className="bg-brand-orange hover:bg-brand-orange-hover text-brand-cream px-6 py-3.5 rounded-xl font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    Rancang Kustom Suvenir
                    <Calculator className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    onClick={() => setActiveTab("catalog")}
                    className="border border-brand-green/30 hover:border-brand-green hover:bg-brand-green/5 text-brand-green px-6 py-3.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
                  >
                    Jelajahi Katalog Artisan
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Stats row */}
                <div className="grid grid-cols-3 gap-4 pt-8 md:pt-12 border-t border-brand-green/10">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold font-display text-brand-green">100%</h3>
                    <p className="text-xs text-brand-green/70">Direct-Trade Beans</p>
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold font-display text-brand-orange">4 Jenis</h3>
                    <p className="text-xs text-brand-green/70">Warna Glazur Bumi</p>
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold font-display text-brand-green">1.500+</h3>
                    <p className="text-xs text-brand-green/70">Suvenir Terkirim</p>
                  </div>
                </div>
              </div>

              {/* Decorative Hero Images Collage */}
              <div className="relative">
                <div className="absolute inset-0 bg-brand-orange/5 rounded-3xl transform rotate-3 scale-105 animate-pulse-slow"></div>
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-brand-green/10 aspect-16/10 lg:aspect-4/3">
                  <img 
                    src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?q=80&w=1200&auto=format&fit=crop" 
                    alt="Proses Pembuatan Pottery Tanah Liat" 
                    className="w-full h-full object-cover brightness-95"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-green/85 via-transparent to-transparent flex flex-col justify-end p-6 sm:p-10">
                    <span className="text-brand-orange text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-brand-orange" /> Studio Kasongan, Yogyakarta
                    </span>
                    <h4 className="text-brand-cream text-lg sm:text-2xl font-bold font-display leading-tight max-w-md">
                      "Menemukan kehidupan baru dari tanah keramat dan biji kopi yang jatuh."
                    </h4>
                    <p className="text-brand-cream/70 text-xs sm:text-sm mt-1">Dikerjakan secara etis oleh pengrajin lokal untuk menyajikan kehangatan sejati.</p>
                  </div>
                </div>
                
                {/* Micro floating product preview card */}
                <div className="absolute -bottom-6 -left-6 bg-brand-cream-dark border border-brand-green/15 p-4 rounded-2xl shadow-xl hidden sm:flex items-center gap-3 max-w-[240px]">
                  <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                    <img 
                      src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=200&auto=format&fit=crop" 
                      alt="Artisan cup and coffee"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-brand-green">Saka Mug + Gayo Wine</h5>
                    <p className="text-[10px] text-brand-orange font-semibold">Rekomendasi Paket Pas</p>
                    <button 
                      onClick={() => setActiveTab("catalog")} 
                      className="text-[9px] text-brand-green font-bold underline flex items-center mt-1"
                    >
                      Beli Paket &rarr;
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* KEUANGGULAN PRODUK & NILA-NILAI KAMI (The Three Pillars) */}
            <div className="space-y-8 bg-brand-cream-dark/50 p-6 sm:p-10 rounded-3xl border border-brand-green/5">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-extrabold text-brand-orange uppercase tracking-widest">Aura Keunikan Arana</span>
                <h2 className="text-3xl font-extrabold font-display text-brand-green">Mengapa Memilih Kami?</h2>
                <p className="text-sm text-brand-green/75">Meja makan dan sudut santaimu pantas mendapatkan kisah kearifan lokal yang dikemas secara modern.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
                <div className="bg-brand-cream p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-4">
                  <div className="bg-brand-orange/10 text-brand-orange w-12 h-12 rounded-xl flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-brand-green">Tangan Pertama Pengrajin</h3>
                  <p className="text-xs sm:text-sm text-brand-green/85 leading-relaxed">
                    Setiap piring, mangkuk, dan alat seduh kopi v60 kami dicetak manual menggunakan roda putar berkecepatan lambat di Yogyakarta dan Bandung, kemudian dipanggang 2 kali pada suhu tinggi 1.250°C.
                  </p>
                </div>

                <div className="bg-brand-cream p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-4">
                  <div className="bg-brand-green/10 text-brand-green w-12 h-12 rounded-xl flex items-center justify-center">
                    <Coffee className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-brand-green">Kopi Klasik Bersertifikat</h3>
                  <p className="text-xs sm:text-sm text-brand-green/85 leading-relaxed">
                    Biji kopi spesialisasi kami langsung dibeli dari koperasi tani Jawa Barat, Aceh, Toraja, hingga Bali dengan harga 20% di atas nilai wajar pasar (Fairtrade), menjamin kehidupan tani pedesaan yang mulia.
                  </p>
                </div>

                <div className="bg-brand-cream p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-4">
                  <div className="bg-brand-orange/10 text-brand-orange w-12 h-12 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-brand-green">Kustomisasi Digital & AI</h3>
                  <p className="text-xs sm:text-sm text-brand-green/85 leading-relaxed">
                    Arana menghadirkan kalkulator simulasi kustomisasi suvenir terintegrasi asisten AI Gemini terhebat untuk membantu Anda mengkalkulasi harga, mencetak ukiran nama khusus, and meramu ide hampers terindah.
                  </p>
                </div>
              </div>
            </div>

            {/* SECTIONS PROMO: KUSTOMISASI SOUVENIR DENGAN PRICING REAL-TIME */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-brand-green text-brand-cream p-6 sm:p-12 rounded-3xl relative overflow-hidden items-center shadow-xl">
              <div className="absolute top-0 right-0 w-80 h-80 bg-brand-orange/15 rounded-full blur-3xl -mr-16 -mt-16"></div>
              <div className="lg:col-span-7 space-y-6 relative z-10">
                <span className="text-xs font-bold text-brand-orange uppercase bg-white/5 py-1.5 px-3.5 rounded-full border border-white/10 inline-block">
                  Layanan Suvenir Pernikahan &amp; Korporat
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold font-display leading-tight">
                  Adakah Acara Spesial yang Sedang Anda Persiapkan?
                </h2>
                <p className="text-sm text-brand-cream/80 leading-relaxed">
                  Kami mengerti setiap pernikahan, peluncuran produk korporat, atau hampers hari raya memerlukan identitas istimewa. Lewat simulator suvenir Arana, Anda bisa mendesain cangkir impian secara visual, memberi ukiran nama, menyetel anyaman bambu etis, hingga mendapatkan harga grosir instan yang sangat kompetitif.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={() => setActiveTab("souvenir")}
                    className="bg-brand-orange hover:bg-brand-orange-hover text-brand-cream px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-md"
                  >
                    Mulai Mendesain &rarr;
                  </button>
                  <button 
                    onClick={() => {
                      setChatMode("buyer");
                      setMessages(prev => [
                        ...prev,
                        {
                          role: "user",
                          content: "Bisa jelaskan opsi paket souvenir pernikahan terpopular di Arana Nusantara dng budget di bawah 100 ribu?",
                          mode: "buyer"
                        }
                      ]);
                      setActiveTab("ai-helper");
                      triggerGeminiCall(
                        "Bisa jelaskan opsi paket souvenir pernikahan terpopular di Arana Nusantara dng budget di bawah 100 ribu?",
                        [...messages, {role: "user", content: "Bisa jelaskan opsi paket souvenir pernikahan terpopular di Arana Nusantara dng budget di bawah 100 ribu?", mode: "buyer"}],
                        "buyer"
                      );
                    }}
                    className="border border-white/20 hover:border-white hover:bg-white/5 text-brand-cream px-6 py-3 rounded-xl font-semibold text-sm transition-all"
                  >
                    Hubungi AI Konsultan
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5 relative">
                <div className="rounded-2xl overflow-hidden border-2 border-white/15 shadow-xl rotate-1 max-w-sm mx-auto">
                  <img 
                    src="https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=600&auto=format&fit=crop" 
                    alt="Artisan ceramic packaging hampers" 
                    className="w-full h-80 object-cover"
                  />
                  <div className="bg-brand-green-light p-4 text-center">
                    <p className="text-xs font-semibold text-brand-orange">Dripper Keramik + Hampers Peti Bambu</p>
                    <p className="text-[10px] text-brand-cream/60 mt-0.5">Mulai Rp 150.000 (Dapatkan Bulk Discount)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* COFFEE SOMMELIER & POTTERY COMBO PARING SHOWCASE */}
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between items-start gap-4">
                <div>
                  <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">Arsip Perjamuan Tradisional</span>
                  <h2 className="text-3xl font-extrabold font-display text-brand-green">Seni Penyelarasan Rasa (Pairing Guide)</h2>
                  <p className="text-sm text-brand-green/75">Cangkir yang tepat akan memunculkan kekayaan rasa unik dari biji kopi tersayang Anda.</p>
                </div>
                <button 
                  onClick={() => setActiveTab("catalog")}
                  className="text-sm font-bold text-brand-orange hover:text-brand-orange-hover flex items-center gap-1 group text-right"
                >
                  Lihat Semua Menu
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Pair cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <div className="bg-brand-cream-dark border border-brand-green/10 p-6 rounded-2xl flex flex-col sm:flex-row gap-6">
                  <div className="w-full sm:w-1/3 aspect-square rounded-xl overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=400&auto=format&fit=crop" 
                      alt="Saka Mug Coffee Blend" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-full sm:w-2/3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="bg-brand-orange/10 text-brand-orange text-[10px] uppercase font-bold px-2 py-1 rounded inline-block">
                        Rekomendasi Hangat
                      </div>
                      <h3 className="text-lg font-bold font-display text-brand-green">Saka Mug &amp; Java Preanger Washed</h3>
                      <p className="text-xs text-brand-green/80 leading-relaxed">
                        Cangkir tanah pasir yang berpori ramah dng keasaman sitrus Java Preanger. Mug tebal ini meredam panas agar lidah senantiasa bersahaja mengecap rasa madu manis melati kopi Parahyangan.
                      </p>
                    </div>
                    <button 
                      onClick={() => {
                        setChatMode("buyer");
                        setActiveTab("ai-helper");
                        const query = "Mengapa Java Preanger paling pas disajikan dng Saka Mug? Jelaskan detail sains dan kearifan rasa di balik kombinasi ini.";
                        setMessages(prev => [...prev, {role: "user", content: query, mode: "buyer"}]);
                        triggerGeminiCall(query, [...messages, {role: "user", content: query, mode: "buyer"}], "buyer");
                      }}
                      className="text-xs font-bold text-brand-green underline text-left mt-4 hover:text-brand-orange"
                    >
                      Tanya AI Mengapa &rarr;
                    </button>
                  </div>
                </div>

                <div className="bg-brand-cream-dark border border-brand-green/10 p-6 rounded-2xl flex flex-col sm:flex-row gap-6">
                  <div className="w-full sm:w-1/3 aspect-square rounded-xl overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=400&auto=format&fit=crop" 
                      alt="Bumi Ceramic Dripper pairing" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-full sm:w-2/3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="bg-brand-orange/10 text-brand-orange text-[10px] uppercase font-bold px-2 py-1 rounded inline-block">
                        Pilihan Pour-Over
                      </div>
                      <h3 className="text-lg font-bold font-display text-brand-green">Bumi Dripper &amp; Gayo Wine Anaerob</h3>
                      <p className="text-xs text-brand-green/80 leading-relaxed">
                        Dripper Bumi mempertahankan suhu ekstraksi tinggi sewaktu menyeduh kopi Wine Gayo yang difermentasi intens. Struktur spiral tebalnya menapis rasa pahit berlebih dan murni menyisakan manis buah anggur.
                      </p>
                    </div>
                    <button 
                      onClick={() => {
                        setChatMode("buyer");
                        setActiveTab("ai-helper");
                        const query = "Bagaimana metode seduh Gayo Wine memakai Bumi Dripper serta rasio kopi optimal agar terasa legit?";
                        setMessages(prev => [...prev, {role: "user", content: query, mode: "buyer"}]);
                        triggerGeminiCall(query, [...messages, {role: "user", content: query, mode: "buyer"}], "buyer");
                      }}
                      className="text-xs font-bold text-brand-green underline text-left mt-4 hover:text-brand-orange"
                    >
                      Resep Seduh AI &rarr;
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* PHILOSOPHY STORY CARD */}
            <div className="bg-[#0e2417] text-brand-cream p-8 sm:p-12 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div className="space-y-4">
                <span className="text-xs font-bold text-brand-orange uppercase tracking-widest block">Cerita Di Balik Nama</span>
                <h2 className="text-3xl font-bold font-serif italic text-brand-cream leading-tight">
                  "Melestarikan Tanah Kasongan, Menghidupkan Para Petani"
                </h2>
                <p className="text-xs sm:text-sm text-brand-cream/80 leading-relaxed">
                  Arana didirikan oleh kolaborasi anak muda Yogyakarta dan petani kopi Jawa Barat di lereng gunung api Purba Nglanggeran. Nama 'Arana' berarti tenang, tulus, dan berakar dari alam raya.
                </p>
                <p className="text-xs sm:text-sm text-brand-cream/80 leading-relaxed">
                  Kami mengoperasikan tungku pembakaran ramah emisi dan mendonasikan 2% keuntungan bersih tahunan untuk penanaman pohon tumpang sari kopi di lereng gunung api penyangga air lokal.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl overflow-hidden aspect-square border border-white/10 shadow-lg">
                  <img src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?q=80&w=400&auto=format&fit=crop" alt="clay craft wheel" className="w-full h-full object-cover" />
                </div>
                <div className="rounded-xl overflow-hidden aspect-square border border-white/10 shadow-lg translate-y-4">
                  <img src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=400&auto=format&fit=crop" alt="coffee farmer cherries" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>

            {/* CUSTOMER REVIEWS (TESTIMONIALS SLIDER) */}
            <div className="space-y-8">
              <div className="text-center space-y-2">
                <span className="text-xs font-extrabold text-brand-orange uppercase tracking-wider">Testimoni Sahabat</span>
                <h2 className="text-3xl font-extrabold font-display text-brand-green">Kata Mereka yang Setia Bersama Arana</h2>
              </div>

              <div id="review-cards-container" className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
                {REVIEWS.map((review) => (
                  <div key={review.id} className="bg-brand-cream-dark/60 p-6 rounded-2xl border border-brand-green/5 flex flex-col justify-between space-y-6 shadow-sm hover:translate-y-[-2px] transition-all">
                    <p className="text-xs sm:text-sm italic text-brand-green/90 leading-relaxed">
                      "{review.text}"
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-brand-orange/30">
                        <img src={review.avatar} alt={review.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-brand-green leading-none">{review.name}</h4>
                        <p className="text-[10px] text-brand-orange font-semibold mt-1">{review.role}, <span className="text-brand-green/60">{review.city}</span></p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: KATALOG ARTISAN (CATALOG WITH FILTER & DETAIL MODAL) */}
        {activeTab === "catalog" && (
          <div id="section-catalog" className="space-y-8 py-4">
            
            {/* Header info */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-brand-orange uppercase tracking-widest block">Menyajikan Jiwa & Rasa</span>
                <h2 className="text-3xl font-extrabold font-display text-brand-green">Koleksi Kriya & Kopi Artisan</h2>
                <p className="text-sm text-brand-green/75 max-w-2xl mt-1">
                  Seluruh produk kami dapat dibeli eceran atau diintegrasikan dalam simulasi suvenir di samping kanan. Temukan cita rasa bumi Nusantara Anda.
                </p>
              </div>
              
              {/* Filter controls */}
              <div id="filter-controls" className="flex items-center gap-2 border border-brand-green/10 bg-brand-cream-dark p-1.5 rounded-xl">
                <button 
                  onClick={() => setFilterCategory("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    filterCategory === "all" ? "bg-brand-green text-brand-cream shadow" : "text-brand-green/80 hover:bg-brand-green/5"
                  }`}
                >
                  Semua
                </button>
                <button 
                  onClick={() => setFilterCategory("pottery")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    filterCategory === "pottery" ? "bg-brand-green text-brand-cream shadow" : "text-brand-green/80 hover:bg-brand-green/5"
                  }`}
                >
                  <Boxes className="w-3.5 h-3.5" />
                  Kriya Tanah Liat
                </button>
                <button 
                  onClick={() => setFilterCategory("coffee")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    filterCategory === "coffee" ? "bg-brand-green text-brand-cream shadow" : "text-brand-green/80 hover:bg-brand-green/5"
                  }`}
                >
                  <Coffee className="w-3.5 h-3.5" />
                  Kopi Nusantara Semerbak
                </button>
              </div>
            </div>

            {/* Products grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
              {PRODUCTS.filter(p => filterCategory === "all" || p.category === filterCategory).map((product) => (
                <div 
                  key={product.id} 
                  className="bg-brand-cream border border-brand-green/10 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group hover:shadow-md hover:border-brand-orange/30 transition-all duration-300"
                >
                  <div className="relative aspect-square overflow-hidden bg-brand-cream-dark">
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute top-3 left-3 bg-brand-green text-brand-cream text-[9px] uppercase font-bold py-1 px-2.5 rounded-md shadow-sm">
                      {product.badge}
                    </span>
                    <span className="absolute bottom-3 right-3 bg-brand-cream/95 backdrop-blur-sm text-brand-green text-xs font-extrabold py-1 px-2 rounded-lg border border-brand-green/10">
                      {product.category === "pottery" ? "🏺 Kriya" : "☕ Kopi"}
                    </span>
                  </div>

                  <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-base text-brand-green font-display leading-tight group-hover:text-brand-orange transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs text-brand-green/85 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between border-t border-brand-green/5">
                      <span className="text-sm font-extrabold text-brand-green">
                        {formIDR(product.price)}
                        {product.category === "coffee" && <span className="text-[10px] text-brand-green/60 font-normal"> /250g</span>}
                      </span>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setSelectedProduct(product)}
                          className="bg-brand-green/5 hover:bg-brand-green/10 text-brand-green px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                        >
                          Detail
                        </button>
                        {product.category === "pottery" && (
                          <button 
                            onClick={() => {
                              setCustomBaseItem(product);
                              setActiveTab("souvenir");
                            }}
                            className="bg-brand-orange text-brand-cream px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-brand-orange-hover transition-all flex items-center gap-1"
                            title="Kustomisasi item ini dalam simulator suvenir"
                          >
                            <Calculator className="w-3 h-3" />
                            Kustom
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* DETAIL MODAL OVERLAY */}
            <AnimatePresence>
              {selectedProduct && (
                <motion.div 
                  id="modal-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
                >
                  <motion.div 
                    id="modal-card"
                    initial={{ scale: 0.95, y: 15 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 15 }}
                    className="bg-brand-cream text-brand-green rounded-3xl overflow-hidden max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-brand-green/20 shadow-2xl relative"
                  >
                    {/* Close Button */}
                    <button 
                      onClick={() => setSelectedProduct(null)}
                      className="absolute top-4 right-4 bg-brand-cream-dark p-2 rounded-full border border-brand-green/15 hover:bg-brand-orange hover:text-white transition-all z-20"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Image side */}
                      <div className="relative h-64 sm:h-auto overflow-hidden bg-brand-cream-dark min-h-[250px]">
                        <img 
                          src={selectedProduct.image} 
                          alt={selectedProduct.name} 
                          className="w-full h-full object-cover absolute inset-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                        <div className="absolute bottom-4 left-4 text-brand-cream">
                          <span className="text-[10px] font-bold tracking-widest bg-brand-orange text-white py-1 px-2.5 rounded uppercase">
                            {selectedProduct.category === "pottery" ? "Kriya Studio" : "Micro-Roastery"}
                          </span>
                        </div>
                      </div>

                      {/* Content side */}
                      <div className="p-6 sm:p-8 space-y-6 flex flex-col justify-between">
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-xl sm:text-2xl font-black font-display text-brand-green leading-tight pr-8">
                              {selectedProduct.name}
                            </h3>
                            <p className="text-sm font-extrabold text-brand-orange mt-1">
                              {formIDR(selectedProduct.price)}
                              {selectedProduct.category === "coffee" && <span className="text-xs text-brand-green/60 font-normal"> /250g</span>}
                            </p>
                          </div>

                          <p className="text-xs sm:text-sm text-brand-green/85 leading-relaxed">
                            {selectedProduct.description}
                          </p>

                          <div className="bg-brand-cream-dark p-4 rounded-xl border border-brand-green/5 text-xs space-y-3">
                            <h4 className="font-extrabold text-brand-orange uppercase tracking-wider text-[10px]">Spesifikasi Detail:</h4>
                            
                            {selectedProduct.category === "pottery" && (
                              <div className="space-y-1.5">
                                <p><strong>Asal Tanah:</strong> {selectedProduct.details.clayType}</p>
                                <p><strong>Keamanan Gelas:</strong> {selectedProduct.details.glazeSafety}</p>
                                <p><strong>Dimensi Ukuran:</strong> {selectedProduct.details.dimension}</p>
                              </div>
                            )}

                            {selectedProduct.category === "coffee" && (
                              <div className="space-y-1.5">
                                <p><strong>Ketinggian Kebun:</strong> {selectedProduct.details.origin}</p>
                                <p><strong>Metode Olah Basah:</strong> {selectedProduct.details.process}</p>
                                <div className="pt-1.5">
                                  <strong>Tasting Notes Favorit:</strong>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {selectedProduct.details.notes?.map((n, i) => (
                                      <span key={i} className="bg-brand-green text-brand-cream text-[9px] font-bold py-0.5 px-2 rounded-full">
                                        {n}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-brand-green/10 flex gap-3">
                          <button 
                            onClick={() => setSelectedProduct(null)}
                            className="bg-brand-green text-brand-cream hover:bg-brand-green-light px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex-grow text-center"
                          >
                            Tutup Jendela
                          </button>
                          {selectedProduct.category === "pottery" ? (
                            <button 
                              onClick={() => {
                                setCustomBaseItem(selectedProduct);
                                setSelectedProduct(null);
                                setActiveTab("souvenir");
                              }}
                              className="bg-brand-orange text-brand-cream hover:bg-brand-orange-hover px-5 py-2.5 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1"
                            >
                              <Calculator className="w-3.5 h-3.5" />
                              Custom Suvenir &rarr;
                            </button>
                          ) : (
                            <button 
                              onClick={() => {
                                setSelectedProduct(null);
                                setChatMode("buyer");
                                setActiveTab("ai-helper");
                                const q = `Rekomendasikan makanan sampingan atau cangkir apa yang cocok jika disajikan menggunakan kopi ${selectedProduct.name}?`;
                                setMessages(prev => [...prev, {role: "user", content: q, mode: "buyer"}]);
                                triggerGeminiCall(q, [...messages, {role: "user", content: q, mode: "buyer"}], "buyer");
                              }}
                              className="bg-brand-orange text-brand-cream hover:bg-brand-orange-hover px-5 py-2.5 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              Tanya AI Pasangannya
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        )}

        {/* TAB 3: KUSTOMISASI SOUVENIR SIMULATOR (INTERACTIVE DESIGNER & BULK CALCULATOR) */}
        {activeTab === "souvenir" && (
          <div id="section-souvenir" className="space-y-8 py-4">
            
            <div className="space-y-1">
              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider block">Simulator Kustom Interaktif</span>
              <h2 className="text-3xl font-extrabold font-display text-brand-green">Simulasi Desain &amp; Perhitungan Harga Grosir</h2>
              <p className="text-sm text-brand-green/75 max-w-3xl">
                Lakukan eksperimen visual kombinasi produk kriya, lapis glazur alami, anyaman kemasan etis, hingga ukiran ukir eksklusif. Perhitungan bulk discount kustom langsung diperbarui seketika!
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Designer controls (Left Side - 7 Cols) */}
              <div className="lg:col-span-7 bg-brand-cream-dark/50 border border-brand-green/10 p-6 sm:p-8 rounded-3xl space-y-6">
                
                {/* 1. Select Pottery Base Item */}
                <div className="space-y-3">
                  <label className="text-xs font-extrabold text-brand-orange uppercase tracking-wider block">
                    Langkah 1: Pilih Keramik Dasar
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    {PRODUCTS.filter(p => p.category === "pottery").map((pot) => (
                      <div 
                        key={pot.id}
                        onClick={() => setCustomBaseItem(pot)}
                        className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                          customBaseItem.id === pot.id 
                            ? "bg-brand-green text-brand-cream border-brand-green shadow-sm" 
                            : "bg-brand-cream text-brand-green/80 border-brand-green/10 hover:border-brand-orange/30"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-white">
                          <img src={pot.image} alt={pot.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold leading-tight truncate">{pot.name}</h4>
                          <p className={`text-[10px] mt-0.5 ${customBaseItem.id === pot.id ? "text-brand-orange" : "text-brand-green/60"}`}>
                            {formIDR(pot.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Select Glaze Layer color */}
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-extrabold text-brand-orange uppercase tracking-wider block">
                      Langkah 2: Pilih Warna Glazur Bumi
                    </label>
                    <p className="text-[10px] text-brand-green/70">Mempengaruhi ketebalan, tampilan warna mengilap, dan hasil akhir keramik Anda.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {GLAZE_OPTIONS.map((glaze) => (
                      <div 
                        key={glaze.id}
                        onClick={() => setCustomGlaze(glaze)}
                        className={`p-3 rounded-xl border cursor-pointer flex items-start gap-3 transition-all ${
                          customGlaze.id === glaze.id 
                            ? "bg-brand-cream border-brand-orange shadow-md ring-1 ring-brand-orange/20" 
                            : "bg-brand-cream/60 text-brand-green border-brand-green/10 hover:border-brand-green/20"
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-full ${glaze.color} border border-brand-green/10 shadow-inner mt-0.5 flex-shrink-0`}></div>
                        <div>
                          <h5 className="text-xs font-bold flex items-center gap-1">
                            {glaze.name}
                            {glaze.id !== "gz-terracotta" && <span className="text-[9px] text-brand-orange font-normal">(+glaze fee)</span>}
                          </h5>
                          <p className="text-[10px] text-brand-green/70 mt-0.5 leading-snug">{glaze.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Engraving option */}
                <div className="space-y-3">
                  <div>
                    <label htmlFor="input-engraving" className="text-xs font-extrabold text-brand-orange uppercase tracking-wider block">
                      Langkah 3: Ukiran Nama Custom (+ Rp4.000 /unit)
                    </label>
                    <p className="text-[10px] text-brand-green/70">Nama pengantin, inisial institusi, atau kutipan pendek akan diukir permanen di alas keramik sebelum pembakaran.</p>
                  </div>
                  <input 
                    id="input-engraving"
                    type="text" 
                    maxLength={25}
                    value={customEngraving}
                    onChange={(e) => setCustomEngraving(e.target.value)}
                    placeholder="Contoh: Sarah & Danu / Studio Ghibli" 
                    className="w-full bg-brand-cream border border-brand-green/15 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none p-3 rounded-xl text-xs"
                  />
                </div>

                {/* 4. Select Packaging Style */}
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-extrabold text-brand-orange uppercase tracking-wider block">
                      Langkah 4: Wadah Kemasan Khas Nusantara
                    </label>
                    <p className="text-[10px] text-brand-green/70">Wadah buatan pengrajin anyaman serat lokal Yogyakarta sebagai penyelimut estetis.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {PACKAGING_OPTIONS.map((pkg) => (
                      <div 
                        key={pkg.id}
                        onClick={() => setCustomPackaging(pkg)}
                        className={`p-3.5 rounded-xl border cursor-pointer flex flex-col justify-between space-y-2 transition-all ${
                          customPackaging.id === pkg.id 
                            ? "bg-brand-green text-brand-cream border-brand-green shadow" 
                            : "bg-brand-cream text-brand-green border-brand-green/10 hover:border-brand-orange/20"
                        }`}
                      >
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold leading-tight">{pkg.name}</h4>
                          <p className={`text-[9px] ${customPackaging.id === pkg.id ? "text-brand-orange" : "text-brand-green/60"}`}>
                            Bahan: {pkg.material}
                          </p>
                        </div>
                        <p className="text-[11px] font-extrabold text-right">
                          +{formIDR(pkg.pricePerUnit)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. Set custom wedding Quantity Slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label htmlFor="slider-quantity" className="text-xs font-extrabold text-brand-orange uppercase tracking-wider block">
                      Langkah 5: Jumlah Pesanan (Minimal 20 Pcs)
                    </label>
                    <span className="bg-brand-orange/15 text-brand-orange text-xs font-extrabold py-1 px-3 rounded-full border border-brand-orange/20">
                      {customQuantity} Pcs
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <input 
                      id="slider-quantity"
                      type="range" 
                      min={20} 
                      max={500} 
                      step={5}
                      value={customQuantity}
                      onChange={(e) => setCustomQuantity(parseInt(e.target.value))}
                      className="w-full accent-brand-orange cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-brand-green/60 px-1 font-semibold">
                      <span>20 pcs (Standard)</span>
                      <span>100 pcs (Diskon 10%)</span>
                      <span>250 pcs (Diskon 15%)</span>
                      <span>500 pcs (Diskon 22%)</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Dynamic Live Estimate Card (Right Side - 5 Cols) */}
              <div className="lg:col-span-5 bg-brand-green text-brand-cream rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl sticky top-28 border border-white/5">
                <div className="flex items-center gap-2 pb-4 border-b border-white/10">
                  <Boxes className="w-5 h-5 text-brand-orange" />
                  <h3 className="text-lg font-bold font-display text-white">Visualisasi Detail Suvenir</h3>
                </div>

                {/* Render visual preview based of Glaze and Base item choice */}
                <div className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-4">
                  <div className="flex items-center gap-4">
                    {/* Interactive clay object simulator */}
                    <div className="w-16 h-16 rounded-2xl relative shadow-md flex items-center justify-center overflow-hidden border border-white/10" style={{ backgroundColor: customGlaze.hex }}>
                      <Coffee className="w-8 h-8 text-white stroke-[1.25]" />
                      <div className="absolute inset-x-0 bottom-0 bg-black/35 py-0.5 text-center text-[8px] tracking-widest uppercase font-bold text-white">
                        {customGlaze.name.split(" ")[0]}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase text-brand-orange tracking-widest">Detail Item Kustom</h4>
                      <h3 className="text-base font-extrabold text-white leading-tight mt-0.5">
                        {customBaseItem.name} ({customGlaze.name})
                      </h3>
                      <p className="text-[10px] text-brand-cream/70 mt-1 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-brand-orange inline" />
                        Aksara Ukir: {customEngraving.trim() ? `"${customEngraving}"` : "Tanpa Nama"}
                      </p>
                    </div>
                  </div>

                  <div className="text-[11px] text-brand-cream/80 bg-white/5 p-3 rounded-lg flex items-center gap-2">
                    <Info className="w-3.5 h-3.5 text-brand-orange flex-shrink-0" />
                    <span>Hampers termasuk kopi bubuk aromatik gratis dalam kemasan tradisional.</span>
                  </div>
                </div>

                {/* Pricing summary list */}
                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-brand-cream/60">Piringan/Mug Dasar</span>
                    <span className="font-semibold">{formIDR(customBaseItem.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-cream/60">Tambahan Glazur Kreatif</span>
                    <span className="font-semibold">
                      {customGlaze.id === "gz-terracotta" ? "Rp0" : customGlaze.id === "gz-emerald" ? "+Rp15.000" : customGlaze.id === "gz-cobalt" ? "+Rp12.000" : "+Rp8.000"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-cream/60">Custom Ukiran Laser</span>
                    <span className="font-semibold">{customEngraving.trim() ? "+Rp4.000" : "Rp0"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-cream/60">Kemasan {customPackaging.name.split(" ")[0]}</span>
                    <span className="font-semibold">+{formIDR(customPackaging.pricePerUnit)}</span>
                  </div>
                  
                  <div className="pt-2 border-t border-white/10 flex justify-between items-center text-sm font-semibold">
                    <span className="text-brand-cream/60">Harga Satuan Kotor</span>
                    <span>{formIDR(pricing.pricePerUnitRaw)}</span>
                  </div>

                  {pricing.discountPercent > 0 && (
                    <div className="flex justify-between items-center text-brand-orange font-bold text-xs">
                      <span>Mitra Bulk Discount ({pricing.discountPercent}%)</span>
                      <span>-{formIDR(pricing.discountPerUnit)} /unit</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-white/15 flex justify-between items-center">
                    <span className="text-brand-cream/70 text-xs">Harga Satuan Bersih</span>
                    <span className="text-sm font-bold text-white">{formIDR(pricing.pricePerUnitFinal)}</span>
                  </div>

                  <div className="pt-4 border-t border-white/20 flex flex-col gap-1">
                    <span className="text-[10px] uppercase font-bold text-brand-cream/50 tracking-wider">Total Estimasi Keseluruhan:</span>
                    <div className="flex justify-between items-baseline pt-1">
                      <span className="text-[10px] text-brand-cream/70">{customQuantity} Pcs suvenir</span>
                      <span className="text-2xl sm:text-3xl font-black font-display text-white tracking-tight">
                        {formIDR(pricing.totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Practical details: duration, weight */}
                <div className="grid grid-cols-2 gap-4 bg-white/5 p-4 rounded-2xl text-[11px] border border-white/5">
                  <div className="space-y-1">
                    <span className="text-brand-cream/40 block uppercase text-[8px] font-bold tracking-wider">Lama Pembuatan</span>
                    <span className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-brand-orange" />
                      &plusmn; {pricing.durationDays} Hari Kerja
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-brand-cream/40 block uppercase text-[8px] font-bold tracking-wider">Estimasi Berat Paket</span>
                    <span className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                      &plusmn; {pricing.totalWeightKg} Kg
                    </span>
                  </div>
                </div>

                {/* CONSULT TO AI BUTTON */}
                <button 
                  onClick={handleConsultSouvenirConcept}
                  className="bg-brand-orange hover:bg-brand-orange-hover text-brand-cream w-full py-4 rounded-2xl font-black text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-white animate-pulse" />
                  Kirim Konsep Suvenir Anda ke AI Konsultan
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <p className="text-[9px] text-center text-brand-cream/60 leading-normal">
                  Saran kecocokan rasa kopi pendamping, kemasan, serta filosofi kriya akan dikupas langsung oleh AI cerdas kami.
                </p>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: KONSULTAN AI ARANA (CHAT DUAL MODE - BACKEND DRIVEN) */}
        {activeTab === "ai-helper" && (
          <div id="section-ai-helper" className="space-y-8 py-4 max-w-4xl mx-auto">
            
            <div className="space-y-1.5 text-center">
              <span className="text-xs font-extrabold text-brand-orange uppercase tracking-wider bg-brand-orange/10 px-3.5 py-1.5 rounded-full border border-brand-orange/20 inline-block">
                Didukung Server-Side Gemini 3.5 Flash
              </span>
              <h2 className="text-3xl font-extrabold font-display text-brand-green leading-snug">
                Portal Dua Sisi Konsultan AI Arana
              </h2>
              <p className="text-sm text-brand-green/75 max-w-2xl mx-auto leading-relaxed">
                Asisten AI kami dapat bertindak sebagai mitra Anda dalam dua hal: memberikan saran belanja keramik-kopi, atau berkolaborasi memajukan bisnis UMKM kriya Anda secara saksama.
              </p>
            </div>

            {/* Chat Mode Selector Tab */}
            <div id="chat-mode-selector" className="grid grid-cols-2 gap-3 p-1.5 bg-brand-cream-dark rounded-2xl border border-brand-green/10">
              <button 
                id="btn-mode-buyer"
                onClick={() => handleChatModeToggle("buyer")}
                className={`py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  chatMode === "buyer" 
                    ? "bg-brand-green text-brand-cream shadow" 
                    : "text-brand-green/75 hover:bg-brand-green/5"
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Pramuniaga &amp; Coffee Sommelier AI</span>
              </button>
              
              <button 
                id="btn-mode-partner"
                onClick={() => handleChatModeToggle("partner")}
                className={`py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  chatMode === "partner" 
                    ? "bg-brand-green text-brand-cream shadow" 
                    : "text-brand-green/75 hover:bg-brand-green/5"
                }`}
              >
                <Briefcase className="w-4 h-4 text-brand-orange" />
                <span>Mitra Pemberdayaan UMKM</span>
              </button>
            </div>

            {/* Chat Area Panel */}
            <div id="chat-panel" className="bg-brand-cream border border-brand-green/15 rounded-3xl overflow-hidden shadow-md flex flex-col h-[550px] relative">
              
              {/* Chat Sub-header info */}
              <div className="bg-brand-cream-dark border-b border-brand-green/10 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-brand-green text-brand-cream p-2 rounded-full">
                    <Bot className="w-5 h-5 text-brand-orange" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-black text-brand-green">
                      {chatMode === "buyer" ? "Pramuniaga Keramik & Coffee Sommelier" : "Mitra Konsultan Strategis UMKM"}
                    </h3>
                    <p className="text-[10px] text-brand-orange font-semibold">Aktif &bull; Respons Kilat</p>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    const defaultMsg = chatMode === "buyer" 
                      ? "Selamat datang di Arana Nusantara. Saya adalah Pramuniaga AI sekaligus Sommelier Coffee/Clay Anda. Mari temukan kombinasi cangkir buatan tangan terindah atau konsultasikan hampers pernikahan kustom dalam aneka budget!"
                      : "Halo Rekan Pegiat UMKM Nusantara! Saya adalah Asisten Bisnis Mitra Arana. Di sini kita bebas berdiskusi perihal ide branding lokal, perhitungan harga yang sehat, pendaftaran NIB, atau menyusun strategi kemasan bersahaja.";
                    
                    setMessages([
                      { role: "model", content: defaultMsg, mode: chatMode }
                    ]);
                  }}
                  className="text-brand-green/60 hover:text-brand-orange p-1.5 rounded-lg hover:bg-brand-green/5 transition-all"
                  title="Resert ulang percakapan"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Message scroll container */}
              <div className="flex-grow p-6 overflow-y-auto space-y-4 max-h-[380px] bg-brand-cream/30">
                {messages.filter(m => m.mode === chatMode).map((msg, index) => (
                  <div 
                    key={index}
                    className={`flex items-start gap-3.5 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                  >
                    <div className={`p-2.5 rounded-full flex-shrink-0 ${
                      msg.role === "user" ? "bg-brand-orange text-white" : "bg-brand-green text-brand-cream"
                    }`}>
                      {msg.role === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5 text-brand-orange" />}
                    </div>
                    
                    <div className={`p-4 rounded-2xl leading-relaxed text-xs sm:text-sm ${
                      msg.role === "user" 
                        ? "bg-brand-orange/10 text-brand-green rounded-tr-none border border-brand-orange/10" 
                        : "bg-brand-cream-dark text-brand-green rounded-tl-none border border-brand-green/5"
                    }`}>
                      {msg.content.split("\n").map((line, lIdx) => (
                        <p key={lIdx} className={line.trim() === "" ? "h-2" : "mb-1 text-xs sm:text-sm"}>
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}

                {isAiLoading && (
                  <div className="flex items-start gap-3.5 max-w-[80%]">
                    <div className="p-2.5 rounded-full bg-brand-green text-brand-cream flex-shrink-0">
                      <Bot className="w-3.5 h-3.5 text-brand-orange animate-spin" />
                    </div>
                    <div className="bg-brand-cream-dark/50 border border-brand-green/5 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                      <span className="w-2 h-2 bg-brand-orange rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-brand-orange rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-2 h-2 bg-brand-orange rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                )}
                
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Quick Chips */}
              <div className="px-6 py-2.5 bg-brand-cream-dark/30 border-t border-brand-green/5 overflow-x-auto flex gap-2 scrollbar-none">
                {QUICK_PROMPTS[chatMode].map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickPromptClick(chip.text)}
                    className="bg-brand-cream border border-brand-green/10 text-brand-green hover:border-brand-orange hover:bg-brand-orange/5 px-3 py-1.5 rounded-full text-[10px] font-semibold flex-shrink-0 transition-all cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Input Form container */}
              <form onSubmit={handleSendChat} className="p-4 bg-brand-cream-dark border-t border-brand-green/10 flex gap-3">
                <input 
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={chatMode === "buyer" ? "Tanyakan perihal produk kopi basah, resep seduh, hampers kustom..." : "Ceritakan ide produk UMKM Anda atau diskusikan pricing..."}
                  className="flex-grow bg-brand-cream border border-brand-green/15 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none px-4 py-3 rounded-xl text-xs sm:text-sm text-brand-green"
                  disabled={isAiLoading}
                />
                
                <button
                  type="submit"
                  disabled={isAiLoading || !chatInput.trim()}
                  className="bg-brand-orange hover:bg-brand-orange-hover text-brand-cream px-5 py-3 rounded-xl font-bold transition-all shadow-md flex items-center justify-center flex-shrink-0 disabled:opacity-40 disabled:hover:bg-brand-orange cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

            </div>
            
            <p className="text-[10px] text-center text-brand-green/65 leading-relaxed italic">
              *Arana Nusantara AI melayani konsultasi tulus menggunakan Gemini 3.5 Flash secara server-side aman, data rahasia bisnis Anda terjamin terlindungi.
            </p>
          </div>
        )}

      </main>

      {/* STORY BANNER FOSTERS BRAND SOUL */}
      <section id="studio-coordinates" className="bg-brand-cream-dark border-t border-b border-brand-green/10 py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <h4 className="font-extrabold font-display text-brand-green uppercase tracking-wide text-xs">Arana Yogyakarta</h4>
            <p className="text-xs text-brand-green/80 leading-relaxed">
              Jalan Kasongan Raya No. 45, Karangmuda, Bangunjiwo, Kec. Kasihan, Bantul, Daerah Istimewa Yogyakarta 55184.
            </p>
            <p className="text-[10px] text-brand-orange font-bold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Studio Tanah Liat Utama
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-extrabold font-display text-brand-green uppercase tracking-wide text-xs">Arana Roastery Bandung</h4>
            <p className="text-xs text-brand-green/80 leading-relaxed">
              Lorong Parahyangan No. 12, Pangalengan, Kabupaten Bandung, Jawa Barat 40378.
            </p>
            <p className="text-[10px] text-brand-orange font-bold flex items-center gap-1.5">
              <Coffee className="w-3.5 h-3.5" /> Laboratorium &amp; Roastery Kopi
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-extrabold font-display text-brand-green uppercase tracking-wide text-xs">Komitmen Hijau Arana</h4>
            <p className="text-xs text-brand-green/80 leading-relaxed">
              Kami mematikan tungku gas alam dan beralih sepenuhnya ke tungku pelet biomassa daur ulang kayu lapuk untuk mematangkannya.
            </p>
            <p className="text-[10px] text-brand-green font-bold flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-brand-orange" /> Zero-Carbon Firing Goal
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-extrabold font-display text-brand-green uppercase tracking-wide text-xs">Jam Kunjung Galeri</h4>
            <p className="text-xs text-brand-green/80 leading-relaxed">
              Setiap Selasa &mdash; Minggu pukul 09:00 &mdash; 18:00 WIB. Nikmati seduhan gratis di keramik buatan Anda sendiri.
            </p>
            <p className="text-[10px] text-brand-orange font-bold flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Kelas Keramik Akhir Pekan
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-brand-green text-brand-cream/80 py-8 px-4 sm:px-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-brand-orange rounded-full p-1.5 flex items-center justify-center">
              <Coffee className="w-4 h-4 text-white" />
            </div>
            <p className="text-xs font-semibold tracking-wider font-display text-white">
              ARANA NUSANTARA &copy; {new Date().getFullYear()}. Karya Bangsa Melayani Negeri dng Hati.
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs font-semibold">
            <a href="#nav-header" className="hover:text-brand-orange transition-colors">Utas Atas</a>
            <span className="text-white/25">|</span>
            <span className="text-brand-orange tracking-widest uppercase text-[9px] font-black">UMKM Naik Kelas</span>
            <span className="text-white/25">|</span>
            <span className="text-brand-cream/40 text-[10px] font-sans">Handmade in Indonesia</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
