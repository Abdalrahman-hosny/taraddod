import type Database from "better-sqlite3";
import { hashPassword } from "./password";

type SeedVariant = { label: string; swatch?: string; priceDelta?: number; stock: number };
type SeedProduct = {
  slug: string;
  name: string;
  latin: string;
  brand: string;
  category: string;
  tagline: string;
  description: string;
  art: string;
  photo: string;
  accent: string;
  price: number;
  comparePrice?: number;
  badge?: string;
  specs: [string, string][];
  variants: SeedVariant[];
};

const CATEGORIES = [
  { slug: "audio", name: "سماعات", tagline: "عزل ضجيج، صوت نضيف، وبطارية تكفي الشغل والطريق", sort: 1 },
  { slug: "speakers", name: "سبيكرات", tagline: "صوت يملأ الأوضة من غير ما تزعج الجيران", sort: 2 },
  { slug: "desk", name: "عتاد المكتب", tagline: "كيبورد وماوس ومايك تخلّي شغلك أسرع", sort: 3 },
  { slug: "wearables", name: "ساعات", tagline: "متابعة نوم ونبض وإشعارات من غير ما تفتح الموبايل", sort: 4 },
  { slug: "power", name: "شواحن ووصلات", tagline: "شاحن واحد لكل أجهزتك، وكابل مش هيتقطع بعد شهر", sort: 5 },
];

const PRODUCTS: SeedProduct[] = [
  {
    slug: "vanta-a1",
    name: "فانتا A1",
    latin: "VANTA A1",
    brand: "VANTA",
    category: "audio",
    tagline: "سماعة رأس لاسلكية بعزل ضجيج نشط",
    description:
      "سماعة فوق الأذن بمشابك ألمنيوم ووسائد إسفنج ذاكرة. عزل الضجيج النشط بيشتغل على ثلاث مستويات، والوضع الشفاف بيرجّع صوت المكتب من غير ما تشيل السماعة. بطارية ٤٠ ساعة مع العزل، و١٠ دقايق شحن تكفي ٥ ساعات.",
    art: "headphones",
    photo: "/products/vanta-a1.jpg",
    accent: "#d8ff3e",
    price: 495000,
    comparePrice: 620000,
    badge: "الأكثر مبيعًا",
    specs: [
      ["الاتصال", "Bluetooth 5.3 / USB-C / جاك 3.5 مم"],
      ["البطارية", "٤٠ ساعة مع ANC، ٦٠ ساعة بدون"],
      ["الوزن", "٢٦٤ جرام"],
      ["الضمان", "سنتان ضمان محلي"],
    ],
    variants: [
      { label: "أسود مطفي", swatch: "#111111", stock: 14 },
      { label: "أبيض ثلجي", swatch: "#e8e8e2", stock: 6 },
      { label: "ليموني", swatch: "#d8ff3e", priceDelta: 15000, stock: 3 },
    ],
  },
  {
    slug: "vanta-a1-pro",
    name: "فانتا A1 برو",
    latin: "VANTA A1 PRO",
    brand: "VANTA",
    category: "audio",
    tagline: "نسخة الاستوديو بعزل أعمق وصوت أوسع",
    description:
      "نفس جسم A1 بدرايفرات ٤٥ مم وصوت أوسع، مع وصلة USB-C صوتية للشغل على اللابتوب من غير دونجل. مناسبة للمونتاج والتسجيل لأن وضع المونيتور بيشيل أي معالجة إضافية.",
    art: "headphones",
    photo: "/products/vanta-a1-pro.jpg",
    accent: "#1f3bff",
    price: 740000,
    specs: [
      ["الدرايفر", "٤٥ مم ديناميكي"],
      ["الاتصال", "Bluetooth 5.3 / USB-C صوتي"],
      ["البطارية", "٣٦ ساعة"],
      ["الضمان", "سنتان ضمان محلي"],
    ],
    variants: [
      { label: "أسود مطفي", swatch: "#111111", stock: 9 },
      { label: "رمادي معدني", swatch: "#8b8f94", stock: 4 },
    ],
  },
  {
    slug: "nimbus-buds",
    name: "نيمبوس بادز",
    latin: "NIMBUS BUDS",
    brand: "NIMBUS",
    category: "audio",
    tagline: "سماعة أذن لاسلكية بحجم علبة الكبريت",
    description:
      "سماعة أذن خفيفة للاستخدام اليومي، مقاومة للعرق، وبتتصل بجهازين في نفس الوقت. علبة الشحن بتدي ٢٤ ساعة إضافية، وبصمة اللمس بتتقفل لوحدها عشان متغلطش وانت بتتكلم.",
    art: "earbuds",
    photo: "/products/nimbus-buds.jpg",
    accent: "#d8ff3e",
    price: 235000,
    comparePrice: 289000,
    badge: "عرض",
    specs: [
      ["الاتصال", "Bluetooth 5.3، اتّصال بجهازين"],
      ["البطارية", "٦ ساعات + ١٨ ساعة في العلبة"],
      ["المقاومة", "IPX4"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [
      { label: "أسود", swatch: "#111111", stock: 22 },
      { label: "أبيض", swatch: "#f4f4ef", stock: 11 },
    ],
  },
  {
    slug: "nimbus-buds-sport",
    name: "نيمبوس بادز سبورت",
    latin: "NIMBUS BUDS SPORT",
    brand: "NIMBUS",
    category: "audio",
    tagline: "خُطّاف أذن ثابت للجري والجيم",
    description:
      "سماعة أذن بخُطّاف مرن بيمسك في الأذن وقت الحركة، مقاومة للعرق بدرجة IPX7، وصوت بيحافظ على إيقاع واضح في النادي. العلبة بتتشحن بالكابل نفسه بتاع الموبايل.",
    art: "earbuds",
    photo: "/products/nimbus-buds-sport.jpg",
    accent: "#1f3bff",
    price: 289000,
    specs: [
      ["الاتصال", "Bluetooth 5.2"],
      ["البطارية", "٨ ساعات + ٢٠ ساعة في العلبة"],
      ["المقاومة", "IPX7"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [{ label: "أسود/أزرق", swatch: "#1f3bff", stock: 16 }],
  },
  {
    slug: "korda-studio-40",
    name: "كوردا ستوديو 40",
    latin: "KORDA STUDIO 40",
    brand: "KORDA",
    category: "audio",
    tagline: "سماعة سلكية للاستوديو مفتوحة الخلفية",
    description:
      "سماعة سلكية بمقاومة ٨٠ أوم ووسائد قابلة للتغيير، بتفصل الأصوات أحسن من السماعات اللاسلكية. الكابل بيتفك ويتغير، والوصلة ٣.٥ مم مع أداة تحويل ٦.٣ مم في العلبة.",
    art: "headphones",
    photo: "/products/korda-studio-40.jpg",
    accent: "#e8b25a",
    price: 560000,
    specs: [
      ["المقاومة", "٨٠ أوم"],
      ["الاستجابة", "٥ هرتز – ٣٥ كيلو هرتز"],
      ["الكابل", "٣ متر قابل للتغيير"],
      ["الضمان", "سنتان"],
    ],
    variants: [{ label: "أسود", swatch: "#111111", stock: 7 }],
  },
  {
    slug: "orbit-mini",
    name: "أوربت ميني",
    latin: "ORBIT MINI",
    brand: "ORBIT",
    category: "speakers",
    tagline: "سبيكر بلوتوث محمول يقعد في اليد",
    description:
      "سبيكر بحجم كوباية، صوت أعلى من حجمه، وبطارية ١٤ ساعة. بيقفل بجسم معدني مقاوم للرشاش، وفيه ميكروفون للكلام في الاجتماعات.",
    art: "speaker",
    photo: "/products/orbit-mini.jpg",
    accent: "#d8ff3e",
    price: 189000,
    badge: "جديد",
    specs: [
      ["القدرة", "١٠ وات"],
      ["البطارية", "١٤ ساعة"],
      ["المقاومة", "IPX5"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [
      { label: "أسود", swatch: "#111111", stock: 18 },
      { label: "كحلي", swatch: "#22335c", stock: 9 },
    ],
  },
  {
    slug: "orbit-stage-200",
    name: "أوربت ستيج 200",
    latin: "ORBIT STAGE 200",
    brand: "ORBIT",
    category: "speakers",
    tagline: "سبيكر أوضة بقدرة ٨٠ وات",
    description:
      "سبيكر للأوضة أو الصالة بقدرة ٨٠ وات ومخرج باص من ورا. بيتوصل بالبلوتوث أو بالكابل الضوئي للتلفزيون، وفيه ريموت ومثبت حائط في العلبة.",
    art: "speaker",
    photo: "/products/orbit-stage-200.jpg",
    accent: "#1f3bff",
    price: 645000,
    comparePrice: 720000,
    specs: [
      ["القدرة", "٨٠ وات RMS"],
      ["المداخل", "Bluetooth / Optical / AUX"],
      ["الإضافات", "ريموت + مثبت حائط"],
      ["الضمان", "سنتان"],
    ],
    variants: [{ label: "أسود", swatch: "#111111", stock: 8 }],
  },
  {
    slug: "halo-beam",
    name: "هالو بيم",
    latin: "HALO BEAM",
    brand: "HALO",
    category: "speakers",
    tagline: "سبيكر مكتب صغير بصوت واضح",
    description:
      "سبيكر مكتب بحجم كف اليد، بيقعد جنب الشاشة من غير ما ياخد مساحة، وفيه إضاءة خفيفة بتتظبط من التطبيق. مناسب للمكتب أو غرفة صغيرة.",
    art: "speaker",
    photo: "/products/halo-beam.jpg",
    accent: "#e8b25a",
    price: 320000,
    specs: [
      ["القدرة", "٣٠ وات"],
      ["الحجم", "١٨ × ٩ سم"],
      ["الإضاءة", "٥ مستويات من التطبيق"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [{ label: "أسود", swatch: "#111111", stock: 12 }],
  },
  {
    slug: "halo-sub-8",
    name: "هالو سَب 8",
    latin: "HALO SUB 8",
    brand: "HALO",
    category: "speakers",
    tagline: "صب ووفر ٨ بوصة للصالة",
    description:
      "صب ووفر ٨ بوصة بقدرة ١٢٠ وات، بيتوصل مع أي سبيكر أو ريسيفر، ومفتاح طور عشان تظبطه مع باقي السماعات. جسمه خشب MDF تقيل عشان ما يهتزش.",
    art: "speaker",
    photo: "/products/halo-sub-8.jpg",
    accent: "#1f3bff",
    price: 990000,
    specs: [
      ["القدرة", "١٢٠ وات"],
      ["المقاس", "٨ بوصة"],
      ["المداخل", "LFE / Line in"],
      ["الضمان", "سنتان"],
    ],
    variants: [{ label: "أسود", swatch: "#111111", stock: 5 }],
  },
  {
    slug: "korda-k65",
    name: "كوردا K65",
    latin: "KORDA K65",
    brand: "KORDA",
    category: "desk",
    tagline: "كيبورد ميكانيكي ٦٥٪ بمفاتيح قابلة للتغيير",
    description:
      "كيبورد ميكانيكي بحجم ٦٥٪ بيوفر مساحة الماوس على المكتب. المفاتيح hot-swap يعني تقدر تغيّر السويتش من غير لحام، والجسم ألمنيوم بوزن ثابت على الترابيزة.",
    art: "keyboard",
    photo: "/products/korda-k65.jpg",
    accent: "#d8ff3e",
    price: 375000,
    badge: "الأكثر مبيعًا",
    specs: [
      ["الحجم", "٦٥٪ (٦٨ مفتاح)"],
      ["السويتش", "Hot-swap 3-pin/5-pin"],
      ["الاتصال", "USB-C سلكي"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [
      { label: "سويتش أحمر", swatch: "#c0392b", stock: 10 },
      { label: "سويتش بني", swatch: "#8a5a2b", stock: 7 },
    ],
  },
  {
    slug: "korda-k87",
    name: "كوردا K87",
    latin: "KORDA K87",
    brand: "KORDA",
    category: "desk",
    tagline: "كيبورد TKL لاسلكي بثلاث وصلات",
    description:
      "كيبورد TKL بيتوصل بثلاث طرق: دونجل ٢.٤ جيجا، بلوتوث لثلاث أجهزة، أو كابل USB-C. البطارية ٤٠٠٠ مللي أمبير، وفيه طبقة صوت معزولة بتقلل رنة المفاتيح.",
    art: "keyboard",
    photo: "/products/korda-k87.jpg",
    accent: "#1f3bff",
    price: 430000,
    specs: [
      ["الحجم", "TKL (٨٧ مفتاح)"],
      ["الاتصال", "2.4G / Bluetooth ×3 / USB-C"],
      ["البطارية", "٤٠٠٠ مللي أمبير"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [{ label: "أسود", swatch: "#111111", stock: 6 }],
  },
  {
    slug: "vanta-glide",
    name: "فانتا جلايد",
    latin: "VANTA GLIDE",
    brand: "VANTA",
    category: "desk",
    tagline: "ماوس لاسلكي خفيف ٥٨ جرام",
    description:
      "ماوس لاسلكي بوزن ٥٨ جرام وسِنسور ٢٦ ألف DPI، ببطارية تدوم ٧٠ ساعة وبتتشحن بالكابل. أقدام PTFE ناعمة على أي ترابيزة.",
    art: "mouse",
    photo: "/products/vanta-glide.jpg",
    accent: "#d8ff3e",
    price: 210000,
    comparePrice: 249000,
    specs: [
      ["الوزن", "٥٨ جرام"],
      ["السِنسور", "26,000 DPI"],
      ["البطارية", "٧٠ ساعة"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [
      { label: "أسود", swatch: "#111111", stock: 20 },
      { label: "أبيض", swatch: "#f4f4ef", stock: 0 },
    ],
  },
  {
    slug: "vanta-desk-mat-xl",
    name: "فانتا ديسك مات XL",
    latin: "VANTA DESK MAT XL",
    brand: "VANTA",
    category: "desk",
    tagline: "مفرشة مكتب ٩٠×٤٠ سم بحرف مخيّط",
    description:
      "مفرشة قماش بظهر مطاطي ما بتتحركش، وحرف مخيّط عشان ما يتفتلش مع الوقت. المقاس ٩٠×٤٠ سم بيسع الكيبورد والماوس مع بعض.",
    art: "mat",
    photo: "/products/vanta-desk-mat-xl.jpg",
    accent: "#8b8f94",
    price: 69000,
    specs: [
      ["المقاس", "٩٠ × ٤٠ سم"],
      ["السُمك", "٤ مم"],
      ["الحرف", "مخيّط"],
      ["الضمان", "٦ شهور"],
    ],
    variants: [
      { label: "أسود", swatch: "#111111", stock: 30 },
      { label: "رمادي", swatch: "#8b8f94", stock: 18 },
    ],
  },
  {
    slug: "nimbus-mic-one",
    name: "نيمبوس مايك ون",
    latin: "NIMBUS MIC ONE",
    brand: "NIMBUS",
    category: "desk",
    tagline: "مايك ستريمنج بكارت صوت مدمج",
    description:
      "مايك كبسولة ١٦ مم بباترن كارديويد، كارت صوت مدمج ٢٤ بت/٤٨ كيلو هرتز، ومخرج سماعة بمفتاح كتم بلمسة. بيجي على قاعدة مكتب بحامل مرن.",
    art: "mic",
    photo: "/products/nimbus-mic-one.jpg",
    accent: "#e8b25a",
    price: 410000,
    badge: "جديد",
    specs: [
      ["الكبسولة", "١٦ مم كارديويد"],
      ["التسجيل", "٢٤ بت / ٤٨ كيلو هرتز"],
      ["الاتصال", "USB-C"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [{ label: "أسود", swatch: "#111111", stock: 11 }],
  },
  {
    slug: "halo-watch-s2",
    name: "هالو ووتش S2",
    latin: "HALO WATCH S2",
    brand: "HALO",
    category: "wearables",
    tagline: "ساعة بشاشة AMOLED ومتابعة نوم",
    description:
      "ساعة بشاشة AMOLED ١.٤ بوصة، متابعة نبض وأكسجين ونوم، وأكثر من ١٠٠ نمط تمرين. بتوصل إشعارات الموبايل، وبطاريتها ١٤ يوم في الاستخدام العادي.",
    art: "watch",
    photo: "/products/halo-watch-s2.jpg",
    accent: "#1f3bff",
    price: 690000,
    comparePrice: 790000,
    specs: [
      ["الشاشة", "AMOLED ١.٤ بوصة"],
      ["البطارية", "١٤ يوم"],
      ["المقاومة", "5ATM"],
      ["الضمان", "سنتان"],
    ],
    variants: [
      { label: "٤٢ مم أسود", swatch: "#111111", stock: 8 },
      { label: "٤٦ مم رمادي", swatch: "#8b8f94", priceDelta: 30000, stock: 5 },
    ],
  },
  {
    slug: "halo-watch-fit",
    name: "هالو ووتش فيت",
    latin: "HALO WATCH FIT",
    brand: "HALO",
    category: "wearables",
    tagline: "ساعة رياضية خفيفة ببطارية ١٠ أيام",
    description:
      "ساعة رياضية بوزن ٣٢ جرام، شاشة LCD ملوّنة، وعداد خطوات ونبض على مدار اليوم. مناسبة للمشي والجري ومتابعة النوم من غير شحن يومي.",
    art: "watch",
    photo: "/products/halo-watch-fit.jpg",
    accent: "#d8ff3e",
    price: 340000,
    specs: [
      ["الشاشة", "LCD ١.٦ بوصة"],
      ["البطارية", "١٠ أيام"],
      ["الوزن", "٣٢ جرام"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [
      { label: "أسود", swatch: "#111111", stock: 15 },
      { label: "ليموني", swatch: "#d8ff3e", stock: 6 },
    ],
  },
  {
    slug: "orbit-band",
    name: "أوربت باند",
    latin: "ORBIT BAND",
    brand: "ORBIT",
    category: "wearables",
    tagline: "إسورة ذكية بسيطة للإشعارات والخطوات",
    description:
      "إسورة خفيفة بتعرض إشعارات الموبايل وعدد الخطوات ونبض القلب، ببطارية ٢١ يوم وشاحن مغناطيسي. اختيار عملي لو مش محتاج شاشة كبيرة.",
    art: "band",
    photo: "/products/orbit-band.jpg",
    accent: "#8b8f94",
    price: 125000,
    specs: [
      ["الشاشة", "AMOLED ٠.٩٦ بوصة"],
      ["البطارية", "٢١ يوم"],
      ["المقاومة", "IP68"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [{ label: "أسود", swatch: "#111111", stock: 25 }],
  },
  {
    slug: "pulse-gan-65",
    name: "بالس جاN 65",
    latin: "PULSE GAN 65W",
    brand: "PULSE",
    category: "power",
    tagline: "شاحن GaN بثلاث منافذ ٦٥ وات",
    description:
      "شاحن صغير بثلاث منافذ (٢ USB-C + ١ USB-A) بيشحن لابتوب وموبايل وساعة في نفس الوقت. تقنية GaN خلّته أصغر من نص حجم الشاحن العادي بنفس القدرة.",
    art: "charger",
    photo: "/products/pulse-gan-65.jpg",
    accent: "#d8ff3e",
    price: 115000,
    badge: "الأكثر مبيعًا",
    specs: [
      ["القدرة", "٦٥ وات"],
      ["المنافذ", "2× USB-C + 1× USB-A"],
      ["التقنية", "GaN III"],
      ["الضمان", "سنتان"],
    ],
    variants: [
      { label: "أسود", swatch: "#111111", stock: 40 },
      { label: "أبيض", swatch: "#f4f4ef", stock: 22 },
    ],
  },
  {
    slug: "pulse-hub-7",
    name: "بالس هَب 7",
    latin: "PULSE HUB 7-in-1",
    brand: "PULSE",
    category: "power",
    tagline: "موزّع ٧ منافذ للابتوب",
    description:
      "موزّع USB-C بسبع منافذ: HDMI 4K، إيثرنت، قارئ كروت، ومنفذ شحن ١٠٠ وات. جسم ألمنيوم بيسخن أقل من الموزعات البلاستيك.",
    art: "hub",
    photo: "/products/pulse-hub-7.jpg",
    accent: "#1f3bff",
    price: 148000,
    specs: [
      ["المنافذ", "HDMI 4K / Ethernet / SD / 3× USB / PD 100W"],
      ["الجسم", "ألمنيوم"],
      ["الكابل", "٢٠ سم"],
      ["الضمان", "سنة واحدة"],
    ],
    variants: [{ label: "رمادي", swatch: "#8b8f94", stock: 14 }],
  },
  {
    slug: "pulse-cable-c-2m",
    name: "بالس كابل C",
    latin: "PULSE CABLE C 2M",
    brand: "PULSE",
    category: "power",
    tagline: "كابل USB-C مضفّر ٢ متر ١٠٠ وات",
    description:
      "كابل مضفّر بالنايلون بيدعم شحن ١٠٠ وات ونقل بيانات ٤٨٠ ميجابت. الأطراف معزولة بمعدن عشان ما تتكسرش عند الشد.",
    art: "cable",
    photo: "/products/pulse-cable-c-2m.jpg",
    accent: "#8b8f94",
    price: 32000,
    specs: [
      ["الطول", "٢ متر"],
      ["القدرة", "١٠٠ وات"],
      ["البيانات", "480 Mbps"],
      ["الضمان", "٦ شهور"],
    ],
    variants: [
      { label: "أسود", swatch: "#111111", stock: 60 },
      { label: "أبيض", swatch: "#f4f4ef", stock: 34 },
    ],
  },
];

const REVIEWS: { slug: string; rating: number; body: string; author: number }[] = [
  { slug: "vanta-a1", rating: 5, body: "العزل ممتاز في الأتوبيس، والصوت مش بيرتفع مع الوقت. البطارية فعلاً بتقعد أسبوع معايا.", author: 0 },
  { slug: "vanta-a1", rating: 4, body: "السماعة مريحة بس الوسادة بتحتاج تنظيف كل فترة. الجودة تستاهل السعر.", author: 1 },
  { slug: "vanta-a1", rating: 5, body: "استخدمتها في مكالمات شغل طول اليوم، الميكروفون واضح جدًا.", author: 2 },
  { slug: "korda-k65", rating: 5, body: "أحسن كيبورد استخدمته، السويتش الأحمر هادي وفي نفس الوقت سريع.", author: 1 },
  { slug: "korda-k65", rating: 4, body: "حجم ٦٥٪ محتاج تعوّد يومين على الأسهم، بعدها مريح جدًا.", author: 2 },
  { slug: "nimbus-buds", rating: 4, body: "خفيفة جدًا وبتقعد في الودن، بس الباص مش قوي.", author: 0 },
  { slug: "pulse-gan-65", rating: 5, body: "شاحن صغير بشحن اللابتوب والموبايل مع بعض من غير سخونة.", author: 2 },
  { slug: "halo-watch-s2", rating: 4, body: "الشاشة واضحة في الشمس، ومتابعة النوم دقيقة إلى حد كبير.", author: 0 },
  { slug: "orbit-mini", rating: 5, body: "صوته أعلى من حجمه بكتير، وبيشحن بسرعة.", author: 1 },
  { slug: "vanta-glide", rating: 5, body: "خفيف جدًا على اليد، والسِنسور ثابت في الألعاب.", author: 2 },
];

const COUPONS = [
  { code: "TARADDOD10", kind: "percent", value: 10, min_subtotal: 0, max_uses: 500, used_count: 37, expires_at: null, active: 1 },
  { code: "WELCOME150", kind: "fixed", value: 15000, min_subtotal: 150000, max_uses: 200, used_count: 12, expires_at: null, active: 1 },
  { code: "EID20", kind: "percent", value: 20, min_subtotal: 300000, max_uses: 50, used_count: 50, expires_at: "2026-10-31", active: 1 },
];

function sku(slug: string, index: number) {
  return `${slug.replace(/-/g, "").toUpperCase()}-${String(index + 1).padStart(2, "0")}`;
}

export function seedDatabase(db: Database.Database) {
  const count = db.prepare("SELECT COUNT(*) AS c FROM products").get() as { c: number };
  if (count.c > 0) return;

  const insertCategory = db.prepare("INSERT INTO categories (slug, name, tagline, sort) VALUES (?, ?, ?, ?)");
  const insertProduct = db.prepare(
    `INSERT INTO products (slug, name, latin, brand, category, tagline, description, specs, art, photo, accent, price, compare_price, badge)
     VALUES (@slug, @name, @latin, @brand, @category, @tagline, @description, @specs, @art, @photo, @accent, @price, @comparePrice, @badge)`
  );
  const insertVariant = db.prepare(
    "INSERT INTO variants (product_id, sku, label, swatch, price_delta, stock) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertUser = db.prepare(
    "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)"
  );
  const insertReview = db.prepare("INSERT INTO reviews (product_id, user_id, rating, body) VALUES (?, ?, ?, ?)");
  const insertCoupon = db.prepare(
    `INSERT INTO coupons (code, kind, value, min_subtotal, max_uses, used_count, expires_at, active)
     VALUES (@code, @kind, @value, @min_subtotal, @max_uses, @used_count, @expires_at, @active)`
  );

  // libSQL's remote protocol cannot reuse a statement prepared outside the
  // transaction, so the one-time seed runs without one there.
  const remote = Boolean(process.env.LIBSQL_URL ?? process.env.TURSO_DATABASE_URL);
  const runSeed = () => {
    for (const category of CATEGORIES) insertCategory.run(category.slug, category.name, category.tagline, category.sort);

    for (const product of PRODUCTS) {
      const info = insertProduct.run({
        slug: product.slug,
        name: product.name,
        latin: product.latin,
        brand: product.brand,
        category: product.category,
        tagline: product.tagline,
        description: product.description,
        specs: JSON.stringify(product.specs),
        art: product.art,
        photo: product.photo,
        accent: product.accent,
        price: product.price,
        comparePrice: product.comparePrice ?? null,
        badge: product.badge ?? null,
      });
      const productId = Number(info.lastInsertRowid);
      product.variants.forEach((variant, index) => {
        insertVariant.run(
          productId,
          sku(product.slug, index),
          variant.label,
          variant.swatch ?? null,
          variant.priceDelta ?? 0,
          variant.stock
        );
      });
    }

    insertUser.run("إدارة تردد", "admin@taraddod.store", "+201000000001", hashPassword("Admin#1234"), "admin");
    const customers = [
      ["سارة عبد الله", "sara@example.com", "+201012345678"],
      ["محمود فتحي", "mahmoud@example.com", "+201098765432"],
      ["نور الدين", "noor@example.com", "+201555444333"],
    ];
    for (const [name, email, phone] of customers) {
      insertUser.run(name, email, phone, hashPassword("Demo#1234"), "customer");
    }

    const userRows = db.prepare("SELECT id FROM users WHERE role = 'customer' ORDER BY id").all() as { id: number }[];
    for (const review of REVIEWS) {
      const product = db.prepare("SELECT id FROM products WHERE slug = ?").get(review.slug) as { id: number } | undefined;
      const user = userRows[review.author];
      if (product && user) insertReview.run(product.id, user.id, review.rating, review.body);
    }

    for (const coupon of COUPONS) insertCoupon.run(coupon);
  };

  if (remote) runSeed();
  else db.transaction(runSeed)();
  seedOrders(db);
}

/** A handful of past orders so the admin dashboard has real history on first run. */
function seedOrders(db: Database.Database) {
  const products = db
    .prepare("SELECT id, slug, name, price FROM products WHERE slug IN ('vanta-a1','korda-k65','pulse-gan-65','orbit-mini','halo-watch-s2','nimbus-buds')")
    .all() as { id: number; slug: string; name: string; price: number }[];
  const variantRows = db.prepare("SELECT id, product_id, sku, label, price_delta FROM variants").all() as {
    id: number;
    product_id: number;
    sku: string;
    label: string;
    price_delta: number;
  }[];
  const byProduct = new Map<number, typeof variantRows>();
  for (const variant of variantRows) {
    const list = byProduct.get(variant.product_id) ?? [];
    list.push(variant);
    byProduct.set(variant.product_id, list);
  }

  const plans: { daysAgo: number; status: string; picks: number[]; name: string; city: string; gov: string }[] = [
    { daysAgo: 12, status: "delivered", picks: [0, 2], name: "سارة عبد الله", city: "الفشن", gov: "بني سويف" },
    { daysAgo: 9, status: "delivered", picks: [1], name: "محمود فتحي", city: "مدينة نصر", gov: "القاهرة" },
    { daysAgo: 7, status: "shipped", picks: [3, 5], name: "نور الدين", city: "المنصورة", gov: "الدقهلية" },
    { daysAgo: 5, status: "delivered", picks: [4], name: "سارة عبد الله", city: "الفشن", gov: "بني سويف" },
    { daysAgo: 3, status: "confirmed", picks: [0, 1, 2], name: "محمود فتحي", city: "الإسكندرية", gov: "الإسكندرية" },
    { daysAgo: 1, status: "pending", picks: [5], name: "نور الدين", city: "المنصورة", gov: "الدقهلية" },
    { daysAgo: 0, status: "pending", picks: [2], name: "سارة عبد الله", city: "الفشن", gov: "بني سويف" },
  ];

  const insertOrder = db.prepare(
    `INSERT INTO orders (number, name, email, phone, governorate, city, address, shipping_method, shipping_fee, subtotal, discount, total, status, payment_ref, card_last4, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))`
  );
  const insertItem = db.prepare(
    `INSERT INTO order_items (order_id, variant_id, product_slug, product_name, variant_label, sku, unit_price, qty, line_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertEvent = db.prepare("INSERT INTO order_events (order_id, status, note, created_at) VALUES (?, ?, ?, datetime('now', ?))");

  plans.forEach((plan, index) => {
    const items = plan.picks.map((pick, i) => {
      const product = products[pick % products.length];
      const variants = byProduct.get(product.id) ?? [];
      const variant = variants[i % Math.max(variants.length, 1)];
      const unit = product.price + (variant?.price_delta ?? 0);
      return { product, variant, qty: i === 0 ? 1 : 2, unit, line: unit * (i === 0 ? 1 : 2) };
    });
    const subtotal = items.reduce((sum, item) => sum + item.line, 0);
    const shipping = subtotal >= 400000 ? 0 : 6000;
    const total = subtotal + shipping;
    const offset = `-${plan.daysAgo} days`;
    const number = `TD-${String(260100 + index * 7).padStart(6, "0")}`;
    const info = insertOrder.run(
      number,
      plan.name,
      `${plan.name.split(" ")[0]}@example.com`,
      "+201000000000",
      plan.gov,
      plan.city,
      "شارع الجمهورية، عمارة ١٢، الدور الثالث",
      "standard",
      shipping,
      subtotal,
      0,
      total,
      plan.status,
      `SIM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      String(4000 + index * 111).slice(-4),
      offset,
      offset
    );
    const orderId = Number(info.lastInsertRowid);
    for (const item of items) {
      insertItem.run(
        orderId,
        item.variant?.id ?? null,
        item.product.slug,
        item.product.name,
        item.variant?.label ?? "قياسي",
        item.variant?.sku ?? "N/A",
        item.unit,
        item.qty,
        item.line
      );
    }
    insertEvent.run(orderId, "pending", "تم إنشاء الطلب واستلام الدفع التجريبي", offset);
    if (plan.status !== "pending") insertEvent.run(orderId, "confirmed", "تم تأكيد الطلب من المتجر", offset);
    if (plan.status === "shipped" || plan.status === "delivered") insertEvent.run(orderId, "shipped", "خرج للتوصيل", offset);
    if (plan.status === "delivered") insertEvent.run(orderId, "delivered", "تم التسليم", offset);
  });
}
