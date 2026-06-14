import { Place, PlaceCategory, BudgetRange } from "../types";

export const POPULAR_AREAS = [
  { name: "المعادي", nameEn: "Maadi", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "الزمالك", nameEn: "Zamalek", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "التجمع الخامس", nameEn: "New Cairo", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "مصر الجديدة", nameEn: "Heliopolis", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "مدينة نصر", nameEn: "Nasr City", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "وسط البلد", nameEn: "Downtown", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "الشيخ زايد", nameEn: "Sheikh Zayed", governorate: "الجيزة", governorateEn: "Giza" },
  { name: "6 أكتوبر", nameEn: "6th of October", governorate: "الجيزة", governorateEn: "Giza" },
  { name: "الدقي", nameEn: "Dokki", governorate: "الجيزة", governorateEn: "Giza" },
  { name: "المهندسين", nameEn: "Mohandessin", governorate: "الجيزة", governorateEn: "Giza" },
  { name: "الرحاب", nameEn: "Al Rehab", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "مدينتي", nameEn: "Madinaty", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "الشروق", nameEn: "Al Shorouk", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "المنيل", nameEn: "El Manial", governorate: "القاهرة", governorateEn: "Cairo" },
  { name: "جاردن سيتي", nameEn: "Garden City", governorate: "القاهرة", governorateEn: "Cairo" },
  
  { name: "سموحة", nameEn: "Smouha", governorate: "الإسكندرية", governorateEn: "Alexandria" },
  { name: "كفر عبده", nameEn: "Kafr Abdo", governorate: "الإسكندرية", governorateEn: "Alexandria" },
  { name: "ستانلي", nameEn: "Stanley", governorate: "الإسكندرية", governorateEn: "Alexandria" },
  { name: "جليم", nameEn: "Gleem", governorate: "الإسكندرية", governorateEn: "Alexandria" },
  { name: "سان ستيفانو", nameEn: "San Stefano", governorate: "الإسكندرية", governorateEn: "Alexandria" },
  { name: "ميامي", nameEn: "Miami", governorate: "الإسكندرية", governorateEn: "Alexandria" },
  { name: "المنتزة", nameEn: "El Montaza", governorate: "الإسكندرية", governorateEn: "Alexandria" },
  { name: "بحري", nameEn: "Bahari", governorate: "الإسكندرية", governorateEn: "Alexandria" },
  { name: "العجمي", nameEn: "El Agamy", governorate: "الإسكندرية", governorateEn: "Alexandria" },

  { name: "المنصورة", nameEn: "Mansoura", governorate: "الدقهلية", governorateEn: "Dakahlia" },
  { name: "طنطا", nameEn: "Tanta", governorate: "الغربية", governorateEn: "Gharbia" },
  { name: "الزقازيق", nameEn: "Zagazig", governorate: "الشرقية", governorateEn: "Sharqia" },
  { name: "بورسعيد", nameEn: "Port Said", governorate: "بورسعيد", governorateEn: "Port Said" },
  { name: "الإسماعيلية", nameEn: "Ismailia", governorate: "الإسماعيلية", governorateEn: "Ismailia" },
  { name: "السويس", nameEn: "Suez", governorate: "السويس", governorateEn: "Suez" },
  
  { name: "دهب", nameEn: "Dahab", governorate: "جنوب سيناء", governorateEn: "South Sinai" },
  { name: "الغردقة", nameEn: "Hurghada", governorate: "البحر الأحمر", governorateEn: "Red Sea" },
  { name: "الجونة", nameEn: "El Gouna", governorate: "البحر الأحمر", governorateEn: "Red Sea" },
  { name: "شرم الشيخ", nameEn: "Sharm El Sheikh", governorate: "جنوب سيناء", governorateEn: "South Sinai" },
  { name: "الساحل الشمالي", nameEn: "North Coast", governorate: "مطروح", governorateEn: "Matrouh" },

  { name: "الفيوم", nameEn: "Fayoum", governorate: "الفيوم", governorateEn: "Fayoum" },
  { name: "أسيوط", nameEn: "Asyut", governorate: "أسيوط", governorateEn: "Asyut" },
  { name: "المنيا", nameEn: "Minya", governorate: "المنيا", governorateEn: "Minya" },
  { name: "أسوان", nameEn: "Aswan", governorate: "أسوان", governorateEn: "Aswan" },
  { name: "الأقصر", nameEn: "Luxor", governorate: "الأقصر", governorateEn: "Luxor" }
];

export const MOCK_PLACES: Place[] = [
  {
    id: "p1",
    name: "جرانيتا - سحر الزمالك",
    nameEn: "Granita - Zamalek magic",
    category: PlaceCategory.CAFES,
    governorate: "القاهرة",
    governorateEn: "Cairo",
    area: "الزمالك",
    areaEn: "Zamalek",
    rating: 4.8,
    googleMapsUrl: "https://maps.google.com/?q=Granita+Zamalek",
    description: "كافيه ومطعم كلاسيكي هادئ داخل حديقة كنيسة كل القديسين في الزمالك، يتميز بديكورات كلاسيكية تبعث على الدفء وأجواء تذكرك بحقبة القاهرة الخديوية الأنيقة. مناسب جداً للديتس والمقابلات الراقية.",
    descriptionEn: "A warm, classical cafe and restaurant located inside All Saints Cathedral garden in Zamalek, featuring vintage interior designs that remind you of the elegant Belle Époque of Cairo. Excellent for dates and quiet meetups.",
    address: "داخل كنيسة جميع القديسين الكاتدرائية، شارع شجر الدر، الزمالك، القاهرة",
    addressEn: "Inside All Saints Cathedral, Shagaret El Dor St, Zamalek, Cairo",
    openingHours: "9:00 صباحاً - 11:30 مساءً",
    openingHoursEn: "9:00 AM - 11:30 PM",
    contactNumber: "01200003456",
    coverImage: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1498804103079-a6351b050096?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.PREMIUM,
    attributes: {
      parkingAvailable: true,
      familyFriendly: true,
      suitableForWork: false,
      smokingArea: true,
      nonSmokingArea: true,
      wifiAvailable: true,
      outdoorSeating: true,
      petFriendly: false,
      deliveryAvailable: false
    },
    isFeatured: true,
    reviews: [
      {
        id: "r1_1",
        authorName: "مي عادل",
        authorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
        rating: 5,
        text: "المكان تحفة والأجواء راقية جداً والخدمة فوق الممتازة. جربت تارت الليمون مع القهوة وكان رائعاً. هدوء الزمالك الحقيقي هنا.",
        date: "2026-06-01",
        likesCount: 18,
        likedByList: []
      },
      {
        id: "r1_2",
        authorName: "أحمد الملاح",
        authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
        rating: 4,
        text: "جميل جداً ومريح للأعصاب، والقهوة جودتها رائعة، لكن الخدمة تتأخر قليلاً في عطلات نهاية الأسبوع ومزدحم.",
        date: "2026-05-15",
        likesCount: 5,
        likedByList: []
      }
    ]
  },
  {
    id: "p2",
    name: "مساحة عمل كووِيرك المعادي",
    nameEn: "Cowork Maadi Space",
    category: PlaceCategory.WORKSPACES,
    governorate: "القاهرة",
    governorateEn: "Cairo",
    area: "المعادي",
    areaEn: "Maadi",
    rating: 4.6,
    googleMapsUrl: "https://maps.google.com/?q=Co-working+Maadi",
    description: "مساحة عمل مشتركة ومريحة هادئة في دجلة المعادي، مصممة خصيصاً للطلبة ومبرمجي الفريلانسرز. إنترنت سريع جداً، قهوة مستمرة ممتازة وغرف اجتماعات معزولة.",
    descriptionEn: "A cozy and quiet shared co-working space in Degla, Maadi, custom tailored for students and freelancers. High-speed fiber internet, continuous premium coffee, and isolated meeting rooms.",
    address: "شارع 233، متفرع من شارع النصر، دجلة، المعادي، القاهرة",
    addressEn: "Street 233, off El-Nasr St, Degla, Maadi, Cairo",
    openingHours: "24/7 طوال الأسبوع",
    openingHoursEn: "24/7 all week",
    contactNumber: "01099887766",
    coverImage: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.ECONOMIC,
    attributes: {
      parkingAvailable: false,
      familyFriendly: false,
      suitableForWork: true,
      smokingArea: true,
      nonSmokingArea: true,
      wifiAvailable: true,
      outdoorSeating: true,
      petFriendly: true,
      deliveryAvailable: false
    },
    reviews: [
      {
        id: "r2_1",
        authorName: "خالد سعيد",
        authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
        rating: 5,
        text: "أفضل مكان للمذاكرة والشغل في المعادي، نظيف جداً والناس هناك منظمين جداً والمشروبات متميزة.",
        date: "2026-05-20",
        likesCount: 12,
        likedByList: []
      }
    ]
  },
  {
    id: "p3",
    name: "مطعم زوبة - الطعم البلدي المتدلع",
    nameEn: "Zooba Restaurant - Modern Local Taste",
    category: PlaceCategory.RESTAURANTS,
    governorate: "القاهرة",
    governorateEn: "Cairo",
    area: "الزمالك",
    areaEn: "Zamalek",
    rating: 4.5,
    googleMapsUrl: "https://maps.google.com/?q=Zooba+Zamalek",
    description: "زوبة يقدم الأكل الشعبي المصري التقليدي بنظافة فائقة ولمسة عصرية مبدعة. الفلافل المحشية والكشري والحواوشي متميزون جداً، الأجواء ملونة ومرحة ومستوحاة من الشارع المصري الجميل.",
    descriptionEn: "Zooba serves traditional Egyptian street food with premium quality hygiene standards and a modern creative twist. Their stuffed falafel, koshary, and hawawshi are extraordinary. Bright, colorful local atmosphere.",
    address: "26 شارع 26 يوليو، الزمالك، القاهرة",
    addressEn: "26 July St, Zamalek, Cairo",
    openingHours: "8:00 صباحاً - 3:00 بعد منتصف الليل",
    openingHoursEn: "8:00 AM - 3:00 AM",
    contactNumber: "16082",
    coverImage: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.MODERATE,
    attributes: {
      parkingAvailable: true,
      familyFriendly: true,
      suitableForWork: false,
      smokingArea: false,
      nonSmokingArea: true,
      wifiAvailable: false,
      outdoorSeating: true,
      petFriendly: false,
      deliveryAvailable: true
    },
    reviews: [
      {
        id: "r3_1",
        authorName: "سارة يوسف",
        authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
        rating: 4,
        text: "الفلافل بالجبنة الفيتا خطيرة والبطاطس متبلة تحفة. الأسعار أعلى قليلاً من الأكل الشعبي العادي لكن تستحق النظافة والتغليف المتميز.",
        date: "2026-06-03",
        likesCount: 22,
        likedByList: []
      }
    ]
  },
  {
    id: "p4",
    name: "محمية وادي دجلة - هدوء الطبيعة",
    nameEn: "Wadi El Degla Protectorate",
    category: PlaceCategory.OPEN_PLACES,
    governorate: "القاهرة",
    governorateEn: "Cairo",
    area: "المعادي",
    areaEn: "Maadi",
    rating: 4.7,
    googleMapsUrl: "https://maps.google.com/?q=Wadi+Degla+Protectorate",
    description: "محمية طبيعية خلابة في قلب المعادي، تعتبر ملاذاً لعشاق رياضة الجري، ركوب الدراجات، أو التخييم والشواء مع الأهل والأصدقاء تحت سماء هادئة بعيداً عن صخب القاهرة المزدحمة.",
    descriptionEn: "A magnificent natural reserve right inside Maadi, perfect for hiking, running, mountain biking, or camping and BBQing with friends and family under a serene sky away from Cairo's bustle.",
    address: "آخر شارع الـ زهراء، المعادي، القاهرة",
    addressEn: "End of Zahraa El Maadi St, Cairo",
    openingHours: "8:00 صباحاً - 5:00 مساءً (ويتاح التخييم بتنسيق مسبق)",
    openingHoursEn: "8:00 AM - 5:00 PM (camping with permit)",
    contactNumber: "0223214562",
    coverImage: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.ECONOMIC,
    attributes: {
      parkingAvailable: true,
      familyFriendly: true,
      suitableForWork: false,
      smokingArea: true,
      nonSmokingArea: true,
      wifiAvailable: false,
      outdoorSeating: true,
      petFriendly: true,
      deliveryAvailable: false
    },
    reviews: [
      {
        id: "r4_1",
        authorName: "كريم فهمي",
        authorAvatar: "https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=100&auto=format&fit=crop&q=80",
        rating: 5,
        text: "مكان مذهل ومريح للأعصاب جداً. التنزه وسط الجبال في الصباح الباكر يمنحك طاقة إيجابية رهيبة. تذكرة الدخول رخيصة جداً.",
        date: "2026-05-28",
        likesCount: 34,
        likedByList: []
      }
    ]
  },
  {
    id: "p5",
    name: "جليم باي - الإسكندرية روقان البحر",
    nameEn: "Gleem Bay - Alexandria Sea Breeze",
    category: PlaceCategory.ON_THE_ROAD,
    governorate: "الإسكندرية",
    governorateEn: "Alexandria",
    area: "ستانلي",
    areaEn: "Stanley",
    rating: 4.7,
    googleMapsUrl: "https://maps.google.com/?q=Gleem+Bay+Alexandria",
    description: "مجمع مطاعم وكافيهات مفتوح يمتد في عمق بحر الإسكندرية مباشرة. يمكنك احتساء قهوتك المفضلة وتناول الفطور مع صوت الأمواج ومشاهدة مشهد الغروب الرائع لعروس البحر المتوسط.",
    descriptionEn: "A massive open-air dining complex stretching directly inside the sea. Have your favorite coffee and breakfast with the wave sound and watch the sunset of the beautiful Mediterranean bride, Alexandria.",
    address: "طريق الجيش، جليم، الإسكندرية",
    addressEn: "El-Geish Rd, Gleem, Alexandria",
    openingHours: "7:00 صباحاً - 2:00 بعد منتصف الليل",
    openingHoursEn: "7:00 AM - 2:00 AM",
    contactNumber: "035412345",
    coverImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.MODERATE,
    attributes: {
      parkingAvailable: true,
      familyFriendly: true,
      suitableForWork: true,
      smokingArea: true,
      nonSmokingArea: true,
      wifiAvailable: true,
      outdoorSeating: true,
      petFriendly: false,
      deliveryAvailable: false
    },
    isFeatured: true,
    reviews: [
      {
        id: "r5_1",
        authorName: "عمر الشريف",
        authorAvatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=100&auto=format&fit=crop&q=80",
        rating: 5,
        text: "مفيش أحلى من الفطار والقهوة الصبح هناك على البحر مباشرة. الهواء ممتع والخدمة ممتازة، وموقف السيارات منظم.",
        date: "2026-06-08",
        likesCount: 45,
        likedByList: []
      }
    ]
  },
  {
    id: "p6",
    name: "كافيه الفيشاوي التاريخي",
    nameEn: "El Fishawy Cafe - Historic Khan",
    category: PlaceCategory.CAFES,
    governorate: "القاهرة",
    governorateEn: "Cairo",
    area: "مصر الجديدة", // Or general Cairo historic
    areaEn: "Heliopolis",
    rating: 4.4,
    googleMapsUrl: "https://maps.google.com/?q=El+Fishawy+Cafe",
    description: "أشهر مقهى في مصر ومنطقة حي الحسين التاريخية، يرجع تاريخه لأكثر من مائتي عام. مكان يعج بالتفاصيل الشرقية، والمرايا القديمة الكبيرة، وصوت الست أم كلثوم والشاي بالنعناع الخمسينة المميز.",
    descriptionEn: "One of the oldest and most famous historic cafes in Cairo's Khan el-Khalili, with over 200 years of history. Filled with oriental brass mirrors, classical music, and the iconic mint tea in small traditional glasses.",
    address: "حارة الفيشاوي، متفرع من شارع المشهد الحسيني، الحسين، القاهرة",
    addressEn: "El Fishawy Alley, Khan El Khalili, Cairo",
    openingHours: "طوال الـ 24 ساعة",
    openingHoursEn: "24 Hours open",
    contactNumber: "0225912344",
    coverImage: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.ECONOMIC,
    attributes: {
      parkingAvailable: false,
      familyFriendly: true,
      suitableForWork: false,
      smokingArea: true,
      nonSmokingArea: false,
      wifiAvailable: false,
      outdoorSeating: true,
      petFriendly: true,
      deliveryAvailable: false
    },
    reviews: [
      {
        id: "r6_1",
        authorName: "فاطمة عثمان",
        authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
        rating: 4,
        text: "روح القاهرة الفاطمية كلها هنا. الشاي بالنعناع والبخور والأجواء التاريخية ساحرة، رائع للسياح ومحبي التراث.",
        date: "2026-06-05",
        likesCount: 15,
        likedByList: []
      }
    ]
  },
  {
    id: "p7",
    name: "مساحة عمل ديستريكت التجمع",
    nameEn: "The District Workspace tagamo3",
    category: PlaceCategory.WORKSPACES,
    governorate: "القاهرة",
    governorateEn: "Cairo",
    area: "التجمع الخامس",
    areaEn: "New Cairo",
    rating: 4.7,
    googleMapsUrl: "https://maps.google.com/?q=The+District+New+Cairo",
    description: "مساحة عمل وتطوير فخمة تقع في شارع التسعين الرئيسي بالتجمع الخامس. متميزة بمكاتب مريحة ومناطق استرخاء هادئة مخصصة للأعمال وللاجتماعات الاحترافية والإنترنت السريع فائق السرعة.",
    descriptionEn: "A premium and highly aesthetic workspace located near 90th Street in New Cairo. Ideal for remote professionals and corporate teams with high-speed internet, premium espresso bar, and cozy study pods.",
    address: "شارع التسعين الشمالي، التجمع الخامس، القاهرة الجديدة",
    addressEn: "North 90th St, New Cairo, Cairo",
    openingHours: "8:00 صباحاً - 12:00 منتصف الليل",
    openingHoursEn: "8:00 AM - 12:00 AM",
    contactNumber: "01011112233",
    coverImage: "https://images.unsplash.com/photo-1517502884422-41eaaced0168?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1517502884422-41eaaced0168?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.MODERATE,
    attributes: {
      parkingAvailable: true,
      familyFriendly: false,
      suitableForWork: true,
      smokingArea: true,
      nonSmokingArea: true,
      wifiAvailable: true,
      outdoorSeating: true,
      petFriendly: false,
      deliveryAvailable: false
    },
    reviews: [
      {
        id: "r7_1",
        authorName: "شريف منير",
        authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80",
        rating: 5,
        text: "المكان أنيق جداً والهدوء مثالي لإنجاز الأعمال الصعبة والاجتماعات الهامة مع الشركاء. خدمة ممتازة.",
        date: "2026-06-02",
        likesCount: 9,
        likedByList: []
      }
    ]
  },
  {
    id: "p8",
    name: "لاتينو كافيه - سموحة",
    nameEn: "Latino Cafe - Smouha",
    category: PlaceCategory.RESTAURANTS,
    governorate: "الإسكندرية",
    governorateEn: "Alexandria",
    area: "سموحة",
    areaEn: "Smouha",
    rating: 4.4,
    googleMapsUrl: "https://maps.google.com/?q=Latino+Smouha",
    description: "كافيه ومطعم راقي جداً يقع في منطقة سموحة الهادئة بالإسكندرية، يتميز بجلسات مريحة وتنوع كبير في المنيو من الحلويات الرائعة والوجبات الإيطالية والشرقية اللذيذة المناسبة للعائلات والأصدقاء.",
    descriptionEn: "Elegant restaurant and cafe in Smouha, Alexandria, offering exceptional Italian and Mediterranean meals, delicious pastry options, and visual green ambiance suitable for family gatherings.",
    address: "شارع فوزي معاذ، سموحة، الإسكندرية",
    addressEn: "Fawzy Moaz St, Smouha, Alexandria",
    openingHours: "9:00 صباحاً - 1:00 بعد منتصف الليل",
    openingHoursEn: "9:00 AM - 1:00 AM",
    contactNumber: "034299901",
    coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.PREMIUM,
    attributes: {
      parkingAvailable: true,
      familyFriendly: true,
      suitableForWork: false,
      smokingArea: true,
      nonSmokingArea: true,
      wifiAvailable: true,
      outdoorSeating: true,
      petFriendly: false,
      deliveryAvailable: true
    },
    reviews: [
      {
        id: "r8_1",
        authorName: "هدى علي",
        authorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
        rating: 4,
        text: "المكان شيك وواسع وفطرنا هناك فطار شرقي ممتاز. كيك الشوكولاتة والقهوة يستحقون التجربة.",
        date: "2026-05-30",
        likesCount: 14,
        likedByList: []
      }
    ]
  },
  {
    id: "p9",
    name: "لو برينس طنطا - ملوك الكبدة",
    nameEn: "Le Prince Tanta - Kebda Kings",
    category: PlaceCategory.RESTAURANTS,
    governorate: "الغربية",
    governorateEn: "Gharbia",
    area: "طنطا",
    areaEn: "Tanta",
    rating: 4.6,
    googleMapsUrl: "https://maps.google.com/?q=Tanta+Food",
    description: "أشهر مكان لتناول الكبدة والمخ والسجق الاسكندراني والبلدي في وسط طنطا. الطعم تتبيلته سرية ولذيذة لا تٌنسى، الخدمة عندهم سريعة جداً ويسودها الترحيب الطنطاوي الأصيل.",
    descriptionEn: "Highly popular location in Tanta center specializing in traditional Egyptian spiced beef liver, sausages, and brain dishes. Superb local spices and quick friendly service.",
    address: "شارع البحر الرئيسي، بجوار المعرض، طنطا",
    addressEn: "El-Bahr St, Tanta, Gharbia",
    openingHours: "10:00 صباحاً - 3:00 بعد منتصف الليل",
    openingHoursEn: "10:00 AM - 3:00 AM",
    contactNumber: "0403314455",
    coverImage: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.ECONOMIC,
    attributes: {
      parkingAvailable: true,
      familyFriendly: true,
      suitableForWork: false,
      smokingArea: false,
      nonSmokingArea: true,
      wifiAvailable: false,
      outdoorSeating: false,
      petFriendly: false,
      deliveryAvailable: true
    },
    reviews: [
      {
        id: "r9_1",
        authorName: "مصطفى كامل",
        authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
        rating: 5,
        text: "الأكل طازج وسخن وعمل نمرة واحد في طنطا. السجق بالطماطم هنا خطير والكبدة لوز اللوز.",
        date: "2026-06-10",
        likesCount: 19,
        likedByList: []
      }
    ]
  },
  {
    id: "p10",
    name: "رانديفو المنصورة - كافيه النيل",
    nameEn: "Rendezvous Mansoura - Nile View",
    category: PlaceCategory.CAFES,
    governorate: "الدقهلية",
    governorateEn: "Dakahlia",
    area: "المنصورة",
    areaEn: "Mansoura",
    rating: 4.5,
    googleMapsUrl: "https://maps.google.com/?q=Mansoura+Nile+Cafe",
    description: "مقهى راقي وجميل مطل مباشرة على النيل العظيم بالمنصورة. الجلسة في الهواء الطلق مع فيو مائي يبعث الراحة، متميز بالحلويات الفرنسية الفاخرة والعصائر الطازجة المنعشة.",
    descriptionEn: "Highly atmospheric and beautiful cafe situated on the Nile bank in Mansoura. Open-air terrace with supreme water views, specializing in French pastries and fresh fruit mocktails.",
    address: "المشاية السفلية، أمام نادي جزيرة الورد، المنصورة",
    addressEn: "Lower Mashaya St, Opp. Geziret El-Ward Club, Mansoura",
    openingHours: "8:00 صباحاً - 2:00 بعد منتصف الليل",
    openingHoursEn: "8:00 AM - 2:00 AM",
    contactNumber: "0502214455",
    coverImage: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format&fit=crop&q=80"
    ],
    priceRange: BudgetRange.MODERATE,
    attributes: {
      parkingAvailable: true,
      familyFriendly: true,
      suitableForWork: true,
      smokingArea: true,
      nonSmokingArea: true,
      wifiAvailable: true,
      outdoorSeating: true,
      petFriendly: false,
      deliveryAvailable: false
    },
    reviews: [
      {
        id: "r10_1",
        authorName: "أميرة عاصم",
        authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
        rating: 5,
        text: "قعدات النيل في المنصورة بالصيف ملهاش حل. الكريب الحلو والآيس كريم روعة، والناس محترمين جداً والخدمة سريعة.",
        date: "2026-06-11",
        likesCount: 16,
        likedByList: []
      }
    ]
  }
];
