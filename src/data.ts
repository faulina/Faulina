export interface Product {
  id: string;
  name: string;
  category: "pottery" | "coffee";
  price: number;
  image: string;
  badge: string;
  description: string;
  details: {
    origin?: string;
    altitude?: string;
    process?: string;
    clayType?: string;
    glazeSafety?: string;
    dimension?: string;
    notes?: string[];
  };
}

export interface GlazeOption {
  id: string;
  name: string;
  color: string;
  description: string;
  hex: string;
}

export interface PackagingOption {
  id: string;
  name: string;
  pricePerUnit: number;
  description: string;
  material: string;
}

export const PRODUCTS: Product[] = [
  {
    id: "pot-01",
    name: "Saka Artisan Mug",
    category: "pottery",
    price: 185000,
    badge: "Paling Populer",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop",
    description: "Cangkir tanah liat stoneware bertekstur dengan bintik besi alami dan pegangan ergonomis yang nyaman di jemari.",
    details: {
      clayType: "Stoneware Gunung Kidul",
      glazeSafety: "100% Food Grade, Microwave & Dishwasher Safe",
      dimension: "Diameter: 8cm, Tinggi: 9.5cm, Kapasitas: 320ml"
    }
  },
  {
    id: "pot-02",
    name: "Bumi Ceramic Dripper V60",
    category: "pottery",
    price: 245000,
    badge: "Edisi Khusus",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=600&auto=format&fit=crop",
    description: "Penyeduh kopi keramik berpola spiral dalam yang mempertahankan retensi panas dengan sempurna untuk ekstraksi optimal.",
    details: {
      clayType: "Gunungkidul Speckled Fireclay",
      glazeSafety: "Tahan Panas Ekstrem, Food-safe Mat",
      dimension: "Ukuran standar 01 (1-2 Cangkir)"
    }
  },
  {
    id: "pot-03",
    name: "Nusa Teapot & Cup Set",
    category: "pottery",
    price: 480000,
    badge: "Seni Artisan",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop",
    description: "Satu set teko keramik minimalis dengan sepasang cangkir tanpa pegangan, terinspirasi ritual teh tubruk Nusantara.",
    details: {
      clayType: "Red Terracotta blend-kaolin",
      glazeSafety: "Natural unglazed exterior, food-safe glazed interior",
      dimension: "Teko: 600ml, Cup: 120ml (x2)"
    }
  },
  {
    id: "pot-04",
    name: "Loka Organic Dessert Plate",
    category: "pottery",
    price: 160000,
    badge: "Pendatang Baru",
    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=600&auto=format&fit=crop",
    description: "Piring saji dengan lekukan organis di pinggirannya, memberikan aksen rustic-modern pada setiap hidangan Anda.",
    details: {
      clayType: "Stoneware Kasongan",
      glazeSafety: "Double fired gloss, acid-resistant glaze",
      dimension: "Diameter: 21cm"
    }
  },
  {
    id: "cof-01",
    name: "Java Preanger - Kopi Parahyangan",
    category: "coffee",
    price: 125000,
    badge: "Seduh Klasik",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop", // Coffee beans
    description: "Kopi legendaris Jawa Barat dengan rasa manis madu yang lembut, dipadu aroma melati dan keasaman sitrus yang menyegarkan.",
    details: {
      origin: "Pangalengan, Jawa Barat (1400-1600 MASL)",
      process: "Fully-Washed",
      notes: ["Sweet Honey", "Jasmine Tea", "Lemon Zest"]
    }
  },
  {
    id: "cof-02",
    name: "Sapan Toraja - Specialty Single Origin",
    category: "coffee",
    price: 140000,
    badge: "Bodi Tebal",
    image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=600&auto=format&fit=crop",
    description: "Kopi dengan karakteristik body yang penuh, rasa cokelat hitam yang dominan dengan sentuhan kayu manis manis.",
    details: {
      origin: "Lereng Gunung Sesean, Toraja (1600-1800 MASL)",
      process: "Wet Hulled (Giling Basah)",
      notes: ["Dark Chocolate", "Cinnamon Spice", "Cedarwood Forest"]
    }
  },
  {
    id: "cof-03",
    name: "Gayo Wine - Fermented Specialty",
    category: "coffee",
    price: 165000,
    badge: "Terlaris",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=600&auto=format&fit=crop",
    description: "Biji kopi yang difermentasi intens menghasilkan karakter rasa anggur merah yang kaya, berpadu dengan buah beri manis.",
    details: {
      origin: "Bener Meriah, Aceh (1500 MASL)",
      process: "Anaerobic Natural Wine (30 hari)",
      notes: ["Red Wine grapes", "Blackberry Jam", "Cacao Nibs"]
    }
  },
  {
    id: "cof-04",
    name: "Kintamani Honey - Bali Coffee",
    category: "coffee",
    price: 130000,
    badge: "Manis Lembut",
    image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?q=80&w=600&auto=format&fit=crop",
    description: "Kopi Bali khas yang ditanam berdekatan dengan kebun jeruk, menyajikan aroma marmalade manis berbalut cokelat susu.",
    details: {
      origin: "Kintamani, Bangli, Bali (1200-1350 MASL)",
      process: "Honey Process",
      notes: ["Orange Marmalade", "Caramelized Brown Sugar", "Creamy Milk Chocolate"]
    }
  }
];

export const GLAZE_OPTIONS: GlazeOption[] = [
  {
    id: "gz-terracotta",
    name: "Tanah Terracotta",
    color: "bg-[#d47043]",
    hex: "#d47043",
    description: "Hasil akhir doff tanpa lapisan kaca, memperlihatkan keaslian tanah liat bakar dengan warna jingga keperangan yang hangat."
  },
  {
    id: "gz-emerald",
    name: "Lembah Emerald",
    color: "bg-[#184a32]",
    hex: "#184a32",
    description: "Glaze mengilap tebal dengan corak retak seribu (crackle effect) berwarna hijau hutan pinus yang sangat dalam."
  },
  {
    id: "gz-cobalt",
    name: "Nila Cobalt Glaze",
    color: "bg-[#1d2d50]",
    hex: "#1d2d50",
    description: "Lapisan biru malam klasik berpendar keemasan halus pada area lekukan piringan keramik."
  },
  {
    id: "gz-ash",
    name: "Abuan Ash Gray",
    color: "bg-[#8c857b]",
    hex: "#8c857b",
    description: "Gaya minimalist khas Wabi-Sabi dengan bintik abu-abu dedaunan alami hasil pembakaran tungku kayu tradisional."
  }
];

export const PACKAGING_OPTIONS: PackagingOption[] = [
  {
    id: "pkg-bamboo",
    name: "Peti Bambu Anyaman (Craft)",
    pricePerUnit: 15000,
    material: "Serat Bambu Alami",
    description: "Kotak bambu buatan pengrajin lokal berbahan ramah lingkungan yang sangat estetis untuk hadiah premium."
  },
  {
    id: "pkg-besek",
    name: "Besek Pandan Cantik",
    pricePerUnit: 12000,
    material: "Daun Pandan Kering",
    description: "Wadah anyaman tradisional daun pandan dengan wewangian natural yang unik dan eco-friendly."
  },
  {
    id: "pkg-kraft",
    name: "Karton Kraft Daur Ulang",
    pricePerUnit: 6000,
    material: "Kraft Board 350gsm + Tali Rami",
    description: "Pilihan minimalis modern dengan kardus ramah lingkungan dilengkapi penyangga serat jerami segar."
  }
];

export const REVIEWS = [
  {
    id: 1,
    name: "Dian Sastrowardoyo",
    role: "Penikmat Kopi & Seni",
    city: "Jakarta Selatan",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
    text: "Mug Saka buatan Arana luar biasa hangat di genggaman. Pagi hari rasanya sangat berbeda saat meminum Java Preanger seduhan manual dengan mug keramik bersahaja ini. Kombinasi UMKM yang berakar kuat pada bumi Indonesia."
  },
  {
    id: 2,
    name: "Wira Pratama",
    role: "Founder Kopi Ruang Tenang",
    city: "Bandung",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
    text: "Kami memesan 200 buah Dripper V60 kustom dengan cetakan logo kafe kami sebagai suvenir anniversary. Hasil keramiknya presisi tinggi, glazenya cantik, dan respon tim Arana sangat membantu UMKM kecil seperti kami!"
  },
  {
    id: 3,
    name: "Ni Luh Putu",
    role: "Co-owner Bed & Breakfast Bali",
    city: "Ubud, Bali",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop",
    text: "Set piring Loka dan teko Nusa di B&B kami selalu dipuji oleh tamu asing maupun lokal. Sangat unik, modern tapi tidak melupakan sentuhan kearifan lokal kerajinan tradisional Indonesia."
  }
];
