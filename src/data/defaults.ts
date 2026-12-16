import type {
  GalleryItem,
  MenuItem,
  Offer,
  RestaurantSettings,
  ReviewItem
} from "@/types/restaurant";

export const DEFAULT_SETTINGS: RestaurantSettings = {
  name: "Shyam Rasoi",
  tagline: "100% Pure Vegetarian Kitchen",
  heroHeadline: "Crafted with Tradition, Served with Warmth.",
  heroSubtext:
    "Slow-simmered dals, rich paneer curries, tandoori roti & rice combos, and fragrant biryani — freshly prepared in our pure vegetarian kitchen.",
  heroVideoUrl: "/videos/hero-scroll.mp4",
  phone: "+91 81305 55206",
  address: "RZ-75F, Ground Floor, Main Sagarpur (Opp. Kumar Tent House), New Delhi 110046",
  hours: "11:00 AM – 11:00 PM • Open Daily",
  gstin: "07AABCS1428K1Z9",
  gstPercent: 5,
  zomatoUrl: "https://www.zomato.com/ncr/shyam-rasoi-6-palam-new-delhi/order",
  swiggyUrl: "https://www.swiggy.com/city/delhi/shyam-rasoi-mohan-nagar-sagarpur-rest1063903",
  instagramUrl: "https://www.instagram.com/shyamrasoisagarpur27?utm_source=qr&bqrl=MWwxZHJtc2h1dDR3bw%3D%3D",
  logoUrl: "/images/logo.jpg",
  domain: "shyamrasoi.in",
  fssai: "12224027000184"
};

export const DEFAULT_CATEGORIES: string[] = [
  "Rice Combos",
  "Roti Combos",
  "Paneer & Soya",
  "Dal & Sabzi",
  "Rice & Biryani",
  "Breads & Rotis"
];

export const IMAGE_PRESETS: Array<{ label: string; src: string }> = [
  { label: "Kadhai Paneer", src: "/images/dishes/kadhai-paneer.webp" },
  { label: "Shahi Paneer", src: "/images/dishes/shahi-paneer.webp" },
  { label: "Dal Makhani", src: "/images/dishes/dal-makhani.webp" },
  { label: "Soya Chaap", src: "/images/dishes/soya-chaap.webp" },
  { label: "Veg Biryani", src: "/images/dishes/veg-biryani.webp" },
  { label: "Garlic Naan", src: "/images/dishes/garlic-naan.webp" },
  { label: "Palak Paneer", src: "/images/dishes/palak-paneer.webp" },
  { label: "Royal Veg Thali", src: "/images/gallery-royal-thali.webp" }
];

export const DEFAULT_MENU: MenuItem[] = [
  {
    "id": "sr-101",
    "name": "Special Kadhai Paneer Rice Combo",
    "category": "Rice Combos",
    "price": 299,
    "description": "Fiery kadhai paneer tossed with bell peppers and whole spices served alongside fluffy basmati rice.",
    "image": "/images/dishes/special-kadhai-paneer-rice-combo.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-102",
    "name": "Paneer Masala Rice Combo",
    "category": "Rice Combos",
    "price": 299,
    "description": "Homestyle spiced cottage cheese curry paired in a generous meal plate with steamed rice.",
    "image": "/images/dishes/paneer-masala-rice-combo.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-103",
    "name": "Shahi Paneer Rice Combo",
    "category": "Rice Combos",
    "price": 299,
    "description": "Velvety cashew-saffron shahi paneer gravy served with aromatic long-grain basmati rice.",
    "image": "/images/dishes/shahi-paneer-rice-combo.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-104",
    "name": "Matar Paneer Rice Combo",
    "category": "Rice Combos",
    "price": 299,
    "description": "Sweet green peas and golden paneer cubes simmered in tomato masala with steamed rice.",
    "image": "/images/dishes/matar-paneer-rice-combo.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-105",
    "name": "Palak Paneer Rice Combo",
    "category": "Rice Combos",
    "price": 299,
    "description": "Creamy slow-cooked spinach and paneer paired neatly with fragrant white basmati rice.",
    "image": "/images/dishes/palak-paneer-rice-combo.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-106",
    "name": "Paneer Lababdar Rice Combo",
    "category": "Rice Combos",
    "price": 299,
    "description": "Rich grated-and-cubed paneer lababdar finished with cream beside steamed basmati rice.",
    "image": "/images/dishes/paneer-lababdar-rice-combo.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-107",
    "name": "Dal Makhani Rice Combo",
    "category": "Rice Combos",
    "price": 249,
    "description": "Overnight slow-simmered black lentils topped with butter served alongside steamed rice.",
    "image": "/images/dishes/dal-makhani-rice-combo.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-108",
    "name": "Dal Fry Rice Combo",
    "category": "Rice Combos",
    "price": 229,
    "description": "Golden yellow lentils tempered with cumin and garlic ghee paired with steamed basmati rice.",
    "image": "/images/dishes/dal-fry-rice-combo.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-109",
    "name": "Chole Fry Rice Combo",
    "category": "Rice Combos",
    "price": 239,
    "description": "Punjabi-style roasted-spice chickpeas served hot in a wholesome combo with rice.",
    "image": "/images/dishes/chole-fry-rice-combo.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-110",
    "name": "Rajma Fry Rice Combo",
    "category": "Rice Combos",
    "price": 239,
    "description": "Slow-cooked Jammu red kidney beans in thick onion-tomato masala with steamed rice.",
    "image": "/images/dishes/rajma-fry-rice-combo.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-111",
    "name": "Kadhi Rice Combo",
    "category": "Rice Combos",
    "price": 239,
    "description": "Tangy spiced besan yogurt kadhi with soft pakodas served alongside steamed rice.",
    "image": "/images/dishes/kadhi-rice-combo.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-112",
    "name": "Paneer Bhujia with 2 Tandoori Roti",
    "category": "Roti Combos",
    "price": 249,
    "description": "Crumbled fresh paneer saut\u00e9ed with ginger and tomatoes, served with 2 crisp tandoori rotis.",
    "image": "/images/dishes/paneer-bhujia-2-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-113",
    "name": "Tawa Paneer with 2 Tandoori Roti",
    "category": "Roti Combos",
    "price": 249,
    "description": "Griddle-seared paneer strips in tangy onion-capsicum masala with 2 clay-oven rotis.",
    "image": "/images/dishes/tawa-paneer-2-roti.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-114",
    "name": "Tawa Chaap with 2 Tandoori Roti",
    "category": "Roti Combos",
    "price": 249,
    "description": "Smoky tawa-roasted soya chaap in rich spice gravy paired with 2 hot tandoori rotis.",
    "image": "/images/dishes/tawa-chaap-2-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-115",
    "name": "Soya Chaap with 2 Tandoori Roti",
    "category": "Roti Combos",
    "price": 249,
    "description": "Tender protein-rich soya chaap simmered in North Indian masala with 2 tandoori rotis.",
    "image": "/images/dishes/soya-chaap-2-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-116",
    "name": "Mix Veg with 2 Tandoori Roti",
    "category": "Roti Combos",
    "price": 229,
    "description": "Seasonal garden vegetables tossed in roasted cumin and dry spices with 2 tandoori rotis.",
    "image": "/images/dishes/mix-veg-2-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-117",
    "name": "Matar Mushroom with 2 Tandoori Roti",
    "category": "Roti Combos",
    "price": 239,
    "description": "Juicy button mushrooms and sweet peas cooked in spiced gravy with 2 tandoori rotis.",
    "image": "/images/dishes/matar-mushroom-2-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-118",
    "name": "Baingan Bharta with 2 Tandoori Roti",
    "category": "Roti Combos",
    "price": 249,
    "description": "Charcoal-smoked mashed eggplant saut\u00e9ed with peas and tomatoes plus 2 tandoori rotis.",
    "image": "/images/dishes/baingan-bharta-2-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-119",
    "name": "Kadhai Paneer - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Cottage cheese tossed with crunchy capsicum, crushed coriander seeds, and roasted whole chillies.",
    "image": "/images/dishes/kadhai-paneer.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-120",
    "name": "Kadhai Paneer - Full",
    "category": "Paneer & Soya",
    "price": 360,
    "description": "Cottage cheese tossed with crunchy capsicum, crushed coriander seeds, and roasted whole chillies.",
    "image": "/images/dishes/kadhai-paneer.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-121",
    "name": "Paneer Masala - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Soft paneer cubes braised in a robust, slow-browned onion, ginger, and tomato masala.",
    "image": "/images/dishes/paneer-masala.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-122",
    "name": "Paneer Masala - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Soft paneer cubes braised in a robust, slow-browned onion, ginger, and tomato masala.",
    "image": "/images/dishes/paneer-masala.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-123",
    "name": "Shahi Paneer - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Silky royal cashew-saffron gravy delicately spiced with green cardamom and fresh malai.",
    "image": "/images/dishes/shahi-paneer.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-124",
    "name": "Shahi Paneer - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Silky royal cashew-saffron gravy delicately spiced with green cardamom and fresh malai.",
    "image": "/images/dishes/shahi-paneer.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-125",
    "name": "Matar Paneer - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Tender house paneer and sweet green peas simmered in a comforting homestyle tomato gravy.",
    "image": "/images/dishes/matar-paneer.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-126",
    "name": "Matar Paneer - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Tender house paneer and sweet green peas simmered in a comforting homestyle tomato gravy.",
    "image": "/images/dishes/matar-paneer.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-127",
    "name": "Palak Paneer - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Vibrant farm-fresh spinach puree tempered with desi ghee, cumin, and soft paneer cubes.",
    "image": "/images/dishes/palak-paneer.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-128",
    "name": "Palak Paneer - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Vibrant farm-fresh spinach puree tempered with desi ghee, cumin, and soft paneer cubes.",
    "image": "/images/dishes/palak-paneer.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-129",
    "name": "Chana Masala - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Hearty kabuli chickpeas slow-simmered in roasted amchoor, black cardamom, and ginger masala.",
    "image": "/images/dishes/chana-masala.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-130",
    "name": "Chana Masala - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Hearty kabuli chickpeas slow-simmered in roasted amchoor, black cardamom, and ginger masala.",
    "image": "/images/dishes/chana-masala.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-131",
    "name": "Soya Chaap - Quarter",
    "category": "Paneer & Soya",
    "price": 140,
    "description": "Succulent marinated soya chaap simmered in creamy spiced tomato-cashew gravy.",
    "image": "/images/dishes/soya-chaap.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-132",
    "name": "Soya Chaap - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Succulent marinated soya chaap simmered in creamy spiced tomato-cashew gravy.",
    "image": "/images/dishes/soya-chaap.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-133",
    "name": "Soya Chaap - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Succulent marinated soya chaap simmered in creamy spiced tomato-cashew gravy.",
    "image": "/images/dishes/soya-chaap.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-134",
    "name": "Mix Veg - Quarter",
    "category": "Dal & Sabzi",
    "price": 140,
    "description": "Cauliflower, beans, carrots, and peas saut\u00e9ed with paneer nibs and aromatic dry spices.",
    "image": "/images/dishes/mix-veg.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-135",
    "name": "Mix Veg - Half",
    "category": "Dal & Sabzi",
    "price": 240,
    "description": "Cauliflower, beans, carrots, and peas saut\u00e9ed with paneer nibs and aromatic dry spices.",
    "image": "/images/dishes/mix-veg.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-136",
    "name": "Mix Veg - Full",
    "category": "Dal & Sabzi",
    "price": 280,
    "description": "Cauliflower, beans, carrots, and peas saut\u00e9ed with paneer nibs and aromatic dry spices.",
    "image": "/images/dishes/mix-veg.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-137",
    "name": "Paneer Lababdar - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Rich onion-tomato gravy enriched with grated paneer, roasted cashews, and kasuri methi.",
    "image": "/images/dishes/paneer-lababdar.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-138",
    "name": "Paneer Lababdar - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Rich onion-tomato gravy enriched with grated paneer, roasted cashews, and kasuri methi.",
    "image": "/images/dishes/paneer-lababdar.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-139",
    "name": "Tawa Paneer - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "High-flame griddle-tossed paneer batons glazed with peppers, ajwain, and tangy chaat spice.",
    "image": "/images/dishes/tawa-paneer.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-140",
    "name": "Tawa Paneer - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "High-flame griddle-tossed paneer batons glazed with peppers, ajwain, and tangy chaat spice.",
    "image": "/images/dishes/tawa-paneer.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-141",
    "name": "Matar Mushroom - Quarter",
    "category": "Paneer & Soya",
    "price": 140,
    "description": "Earthy button mushrooms and green peas simmered in fragrant garlic-tomato curry.",
    "image": "/images/dishes/matar-mushroom.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-142",
    "name": "Matar Mushroom - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Earthy button mushrooms and green peas simmered in fragrant garlic-tomato curry.",
    "image": "/images/dishes/matar-mushroom.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-143",
    "name": "Matar Mushroom - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Earthy button mushrooms and green peas simmered in fragrant garlic-tomato curry.",
    "image": "/images/dishes/matar-mushroom.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-144",
    "name": "Paneer Bhujia - Quarter",
    "category": "Paneer & Soya",
    "price": 150,
    "description": "Hand-crumbled fresh cottage cheese tossed with green chillies, onions, and fresh coriander.",
    "image": "/images/dishes/paneer-bhujia.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-145",
    "name": "Paneer Bhujia - Half",
    "category": "Paneer & Soya",
    "price": 250,
    "description": "Hand-crumbled fresh cottage cheese tossed with green chillies, onions, and fresh coriander.",
    "image": "/images/dishes/paneer-bhujia.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-146",
    "name": "Paneer Bhujia - Full",
    "category": "Paneer & Soya",
    "price": 290,
    "description": "Hand-crumbled fresh cottage cheese tossed with green chillies, onions, and fresh coriander.",
    "image": "/images/dishes/paneer-bhujia.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-147",
    "name": "Tawa Chaap - Quarter",
    "category": "Paneer & Soya",
    "price": 140,
    "description": "Charred tawa soya chaap tossed in spicy butter-tomato glaze with crisp onion rings.",
    "image": "/images/dishes/tawa-chaap.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-148",
    "name": "Tawa Chaap - Half",
    "category": "Paneer & Soya",
    "price": 240,
    "description": "Charred tawa soya chaap tossed in spicy butter-tomato glaze with crisp onion rings.",
    "image": "/images/dishes/tawa-chaap.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-149",
    "name": "Tawa Chaap - Full",
    "category": "Paneer & Soya",
    "price": 280,
    "description": "Charred tawa soya chaap tossed in spicy butter-tomato glaze with crisp onion rings.",
    "image": "/images/dishes/tawa-chaap.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-150",
    "name": "Dal Fry - Quarter",
    "category": "Dal & Sabzi",
    "price": 100,
    "description": "Comforting arhar and moong lentils finished with a sizzling cumin, hing, and red-chilli tadka.",
    "image": "/images/dishes/dal-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-151",
    "name": "Dal Fry - Half",
    "category": "Dal & Sabzi",
    "price": 140,
    "description": "Comforting arhar and moong lentils finished with a sizzling cumin, hing, and red-chilli tadka.",
    "image": "/images/dishes/dal-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-152",
    "name": "Dal Fry - Full",
    "category": "Dal & Sabzi",
    "price": 180,
    "description": "Comforting arhar and moong lentils finished with a sizzling cumin, hing, and red-chilli tadka.",
    "image": "/images/dishes/dal-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-153",
    "name": "Dal Makhani - Quarter",
    "category": "Dal & Sabzi",
    "price": 130,
    "description": "Whole black urad simmered 18 hours over slow embers with white butter and cream.",
    "image": "/images/dishes/dal-makhani.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-154",
    "name": "Dal Makhani - Half",
    "category": "Dal & Sabzi",
    "price": 160,
    "description": "Whole black urad simmered 18 hours over slow embers with white butter and cream.",
    "image": "/images/dishes/dal-makhani.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-155",
    "name": "Dal Makhani - Full",
    "category": "Dal & Sabzi",
    "price": 250,
    "description": "Whole black urad simmered 18 hours over slow embers with white butter and cream.",
    "image": "/images/dishes/dal-makhani.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-156",
    "name": "Chole Fry - Quarter",
    "category": "Dal & Sabzi",
    "price": 100,
    "description": "Zesty pan-fried Punjabi chickpeas cooked with roasted anardana and ginger juliennes.",
    "image": "/images/dishes/chole-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-157",
    "name": "Chole Fry - Half",
    "category": "Dal & Sabzi",
    "price": 160,
    "description": "Zesty pan-fried Punjabi chickpeas cooked with roasted anardana and ginger juliennes.",
    "image": "/images/dishes/chole-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-158",
    "name": "Chole Fry - Full",
    "category": "Dal & Sabzi",
    "price": 200,
    "description": "Zesty pan-fried Punjabi chickpeas cooked with roasted anardana and ginger juliennes.",
    "image": "/images/dishes/chole-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-159",
    "name": "Aloo Matar - Quarter",
    "category": "Dal & Sabzi",
    "price": 100,
    "description": "Golden diced potatoes and tender green peas simmered in spiced homestyle tomato curry.",
    "image": "/images/dishes/aloo-matar.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-160",
    "name": "Aloo Matar - Half",
    "category": "Dal & Sabzi",
    "price": 160,
    "description": "Golden diced potatoes and tender green peas simmered in spiced homestyle tomato curry.",
    "image": "/images/dishes/aloo-matar.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-161",
    "name": "Aloo Matar - Full",
    "category": "Dal & Sabzi",
    "price": 200,
    "description": "Golden diced potatoes and tender green peas simmered in spiced homestyle tomato curry.",
    "image": "/images/dishes/aloo-matar.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-162",
    "name": "Aloo Gobhi - Quarter",
    "category": "Dal & Sabzi",
    "price": 100,
    "description": "Cauliflower florets and baby potatoes dry-roasted with turmeric, ginger, and garam masala.",
    "image": "/images/dishes/aloo-gobhi.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-163",
    "name": "Aloo Gobhi - Half",
    "category": "Dal & Sabzi",
    "price": 160,
    "description": "Cauliflower florets and baby potatoes dry-roasted with turmeric, ginger, and garam masala.",
    "image": "/images/dishes/aloo-gobhi.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-164",
    "name": "Aloo Gobhi - Full",
    "category": "Dal & Sabzi",
    "price": 200,
    "description": "Cauliflower florets and baby potatoes dry-roasted with turmeric, ginger, and garam masala.",
    "image": "/images/dishes/aloo-gobhi.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-165",
    "name": "Kadhi Pakoda - Quarter",
    "category": "Dal & Sabzi",
    "price": 100,
    "description": "Slow-whisked sour curd and gram-flour curry studded with soft crispy pakodas.",
    "image": "/images/dishes/kadhi-pakoda.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-166",
    "name": "Kadhi Pakoda - Half",
    "category": "Dal & Sabzi",
    "price": 160,
    "description": "Slow-whisked sour curd and gram-flour curry studded with soft crispy pakodas.",
    "image": "/images/dishes/kadhi-pakoda.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-167",
    "name": "Kadhi Pakoda - Full",
    "category": "Dal & Sabzi",
    "price": 200,
    "description": "Slow-whisked sour curd and gram-flour curry studded with soft crispy pakodas.",
    "image": "/images/dishes/kadhi-pakoda.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-168",
    "name": "Baingan Bharta - Quarter",
    "category": "Dal & Sabzi",
    "price": 120,
    "description": "Open-flame roasted smoky eggplant mashed with onions, green peas, and mustard oil notes.",
    "image": "/images/dishes/baingan-bharta.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-169",
    "name": "Baingan Bharta - Half",
    "category": "Dal & Sabzi",
    "price": 190,
    "description": "Open-flame roasted smoky eggplant mashed with onions, green peas, and mustard oil notes.",
    "image": "/images/dishes/baingan-bharta.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-170",
    "name": "Baingan Bharta - Full",
    "category": "Dal & Sabzi",
    "price": 240,
    "description": "Open-flame roasted smoky eggplant mashed with onions, green peas, and mustard oil notes.",
    "image": "/images/dishes/baingan-bharta.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-171",
    "name": "Rajma Fry - Quarter",
    "category": "Dal & Sabzi",
    "price": 100,
    "description": "Velvety red kidney beans slow-cooked with caramelised onions, garlic, and warm spices.",
    "image": "/images/dishes/rajma-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-172",
    "name": "Rajma Fry - Half",
    "category": "Dal & Sabzi",
    "price": 160,
    "description": "Velvety red kidney beans slow-cooked with caramelised onions, garlic, and warm spices.",
    "image": "/images/dishes/rajma-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-173",
    "name": "Rajma Fry - Full",
    "category": "Dal & Sabzi",
    "price": 200,
    "description": "Velvety red kidney beans slow-cooked with caramelised onions, garlic, and warm spices.",
    "image": "/images/dishes/rajma-fry.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-174",
    "name": "Plain Rice - Quarter",
    "category": "Rice & Biryani",
    "price": 100,
    "description": "Light, fluffy steamed long-grain basmati rice cooked fresh to pair with any curry.",
    "image": "/images/dishes/plain-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-175",
    "name": "Plain Rice - Half",
    "category": "Rice & Biryani",
    "price": 140,
    "description": "Light, fluffy steamed long-grain basmati rice cooked fresh to pair with any curry.",
    "image": "/images/dishes/plain-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-176",
    "name": "Plain Rice - Full",
    "category": "Rice & Biryani",
    "price": 180,
    "description": "Light, fluffy steamed long-grain basmati rice cooked fresh to pair with any curry.",
    "image": "/images/dishes/plain-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-177",
    "name": "Jeera Rice - Quarter",
    "category": "Rice & Biryani",
    "price": 120,
    "description": "Aged basmati rice gently tempered in pure desi ghee with crackling roasted cumin seeds.",
    "image": "/images/dishes/jeera-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-178",
    "name": "Jeera Rice - Half",
    "category": "Rice & Biryani",
    "price": 160,
    "description": "Aged basmati rice gently tempered in pure desi ghee with crackling roasted cumin seeds.",
    "image": "/images/dishes/jeera-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-179",
    "name": "Jeera Rice - Full",
    "category": "Rice & Biryani",
    "price": 200,
    "description": "Aged basmati rice gently tempered in pure desi ghee with crackling roasted cumin seeds.",
    "image": "/images/dishes/jeera-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-180",
    "name": "Fried Rice - Half",
    "category": "Rice & Biryani",
    "price": 200,
    "description": "Wok-tossed basmati rice with crunchy bell peppers, carrots, cabbage, and white pepper.",
    "image": "/images/dishes/fried-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-181",
    "name": "Fried Rice - Full",
    "category": "Rice & Biryani",
    "price": 220,
    "description": "Wok-tossed basmati rice with crunchy bell peppers, carrots, cabbage, and white pepper.",
    "image": "/images/dishes/fried-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-182",
    "name": "Matar Pulao - Half",
    "category": "Rice & Biryani",
    "price": 140,
    "description": "Fragrant ghee-roasted basmati rice studded with sweet green peas and whole bay leaf.",
    "image": "/images/dishes/matar-pulao.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-183",
    "name": "Matar Pulao - Full",
    "category": "Rice & Biryani",
    "price": 220,
    "description": "Fragrant ghee-roasted basmati rice studded with sweet green peas and whole bay leaf.",
    "image": "/images/dishes/matar-pulao.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-184",
    "name": "Veg Biryani - Half",
    "category": "Rice & Biryani",
    "price": 150,
    "description": "Layered dum basmati rice infused with saffron milk, mint, fried onions, and seasonal veg.",
    "image": "/images/dishes/veg-biryani.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-185",
    "name": "Veg Biryani - Full",
    "category": "Rice & Biryani",
    "price": 240,
    "description": "Layered dum basmati rice infused with saffron milk, mint, fried onions, and seasonal veg.",
    "image": "/images/dishes/veg-biryani.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-186",
    "name": "Paneer Pulao - Half",
    "category": "Rice & Biryani",
    "price": 150,
    "description": "Aromatic spiced basmati rice tossed with golden pan-seared paneer cubes and cashews.",
    "image": "/images/dishes/paneer-pulao.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-187",
    "name": "Paneer Pulao - Full",
    "category": "Rice & Biryani",
    "price": 250,
    "description": "Aromatic spiced basmati rice tossed with golden pan-seared paneer cubes and cashews.",
    "image": "/images/dishes/paneer-pulao.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-188",
    "name": "Rajma Rice - Half",
    "category": "Rice & Biryani",
    "price": 100,
    "description": "Classic Delhi comfort bowl of creamy spiced rajma poured over steamed basmati rice.",
    "image": "/images/dishes/rajma-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-189",
    "name": "Rajma Rice - Full",
    "category": "Rice & Biryani",
    "price": 200,
    "description": "Classic Delhi comfort bowl of creamy spiced rajma poured over steamed basmati rice.",
    "image": "/images/dishes/rajma-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-190",
    "name": "Chole Rice - Half",
    "category": "Rice & Biryani",
    "price": 100,
    "description": "Tangy masala chole served generously over warm, fluffy jeera-kissed basmati rice.",
    "image": "/images/dishes/chole-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-191",
    "name": "Chole Rice - Full",
    "category": "Rice & Biryani",
    "price": 200,
    "description": "Tangy masala chole served generously over warm, fluffy jeera-kissed basmati rice.",
    "image": "/images/dishes/chole-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-192",
    "name": "Kadhi Pakoda Rice - Half",
    "category": "Rice & Biryani",
    "price": 150,
    "description": "Home-style besan kadhi and crisp pakodas served together over steamed basmati rice.",
    "image": "/images/dishes/kadhi-pakoda-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-193",
    "name": "Kadhi Pakoda Rice - Full",
    "category": "Rice & Biryani",
    "price": 220,
    "description": "Home-style besan kadhi and crisp pakodas served together over steamed basmati rice.",
    "image": "/images/dishes/kadhi-pakoda-rice.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-194",
    "name": "Tandoori Roti",
    "category": "Breads & Rotis",
    "price": 10,
    "description": "Crisp, smoky whole-wheat flatbread baked fresh on the inner clay walls of our tandoor.",
    "image": "/images/dishes/tandoori-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-195",
    "name": "Butter Tandoori Roti",
    "category": "Breads & Rotis",
    "price": 12,
    "description": "Char-blistered whole-wheat tandoori roti brushed generously with melted table butter.",
    "image": "/images/dishes/butter-tandoori-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-196",
    "name": "Aloo Naan",
    "category": "Breads & Rotis",
    "price": 50,
    "description": "Soft tandoor-baked naan stuffed with spiced mashed potatoes, ajwain, and fresh coriander.",
    "image": "/images/dishes/aloo-naan.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-197",
    "name": "Garlic Naan",
    "category": "Breads & Rotis",
    "price": 60,
    "description": "Hand-stretched clay-oven naan topped with roasted minced garlic, butter, and cilantro.",
    "image": "/images/dishes/garlic-naan.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": false
  },
  {
    "id": "sr-198",
    "name": "Gobhi Naan",
    "category": "Breads & Rotis",
    "price": 50,
    "description": "Flaky leavened naan filled with seasoned grated cauliflower and green chillies.",
    "image": "/images/dishes/gobhi-naan.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-199",
    "name": "Butter Naan",
    "category": "Breads & Rotis",
    "price": 35,
    "description": "Pillow-soft tandoori naan glazed while piping hot with golden cultured butter.",
    "image": "/images/dishes/butter-naan.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-200",
    "name": "Plain Naan",
    "category": "Breads & Rotis",
    "price": 30,
    "description": "Classic light and airy tandoor-baked leavened flatbread with crisp golden blisters.",
    "image": "/images/dishes/plain-naan.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-201",
    "name": "Paneer Naan",
    "category": "Breads & Rotis",
    "price": 60,
    "description": "Rich stuffed naan packed with spiced crumbled cottage cheese, ginger, and herbs.",
    "image": "/images/dishes/paneer-naan.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-202",
    "name": "Plain Tawa Roti",
    "category": "Breads & Rotis",
    "price": 10,
    "description": "Soft, light everyday whole-wheat phulka puffed fresh on a hot iron tawa.",
    "image": "/images/dishes/plain-tawa-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-203",
    "name": "Tawa Butter Roti",
    "category": "Breads & Rotis",
    "price": 12,
    "description": "Hot iron-tawa whole-wheat phulka finished with a comforting touch of pure butter.",
    "image": "/images/dishes/tawa-butter-roti.webp",
    "bestseller": false,
    "available": true,
    "jainAvailable": true
  },
  {
    "id": "sr-204",
    "name": "Laccha Paratha",
    "category": "Breads & Rotis",
    "price": 40,
    "description": "Multi-layered flaky whole-wheat paratha roasted golden crisp in the tandoor with ghee.",
    "image": "/images/dishes/laccha-paratha.webp",
    "bestseller": true,
    "available": true,
    "jainAvailable": true
  }
];

export const DEFAULT_OFFERS: Offer[] = [
  {
    id: "off-1",
    badge: "DINE-IN SPECIAL",
    title: "15% Off on Family Dining",
    description: "Valid on all dine-in & takeaway orders above ₹499. Show this code at your table.",
    code: "SHYAM15",
    validity: "Valid till 31 Dec 2026",
    terms: "Min. order ₹499 • Valid on dine-in & takeaway • Cannot be clubbed with other offers.",
    discountPercent: 15,
    minOrder: 499
  },
  {
    id: "off-2",
    badge: "COMBO DEAL",
    title: "10% Off on Rice & Roti Combos",
    description: "Order combos worth ₹500+ and save 10% automatically on your table bill.",
    code: "COMBO10",
    validity: "Valid till 31 Dec 2026",
    terms: "Min. order ₹500 • Applicable on Rice & Roti Combos • One coupon per bill.",
    discountPercent: 10,
    minOrder: 500
  },
  {
    id: "off-3",
    badge: "WEEKEND FEAST",
    title: "Flat ₹150 Off Above ₹999",
    description: "Celebrate family dinners with flat ₹150 savings on group orders above ₹999.",
    code: "FEAST150",
    validity: "Valid till 31 Dec 2026",
    terms: "Min. order ₹999 • Valid all days on direct orders & dine-in.",
    discountFlat: 150,
    minOrder: 999
  }
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  { src: "/images/gallery-royal-thali.webp", caption: "Royal Pure Veg Feast & Thalis" },
  { src: "/images/signature-shahi.webp", caption: "Signature Shahi Paneer in Brass Bowl" },
  { src: "/images/dishes/kadhai-paneer.webp", caption: "Sizzling Kadhai Paneer" },
  { src: "/images/dishes/dal-makhani.webp", caption: "18-Hour Slow-Simmered Dal Makhani" },
  { src: "/images/dishes/veg-biryani.webp", caption: "Saffron Veg Biryani & Paneer Pulao" },
  { src: "/images/dishes/garlic-naan.webp", caption: "Fresh Tandoori Roti & Garlic Naan" }
];

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    author: "Rohit Sharma",
    area: "Main Sagarpur",
    rating: 5,
    text: "Best pure veg Kadhai Paneer and Dal Makhani in Sagarpur. Fresh taste every single time!"
  },
  {
    id: "rev-2",
    author: "Priya Verma",
    area: "Janakpuri",
    rating: 5,
    text: "Super hygienic kitchen and generous portions. Their Shahi Paneer Rice Combo is our weekend favourite."
  },
  {
    id: "rev-3",
    author: "Ankit Gupta",
    area: "Palam Colony",
    rating: 5,
    text: "Garlic Naan comes piping hot and crisp from the tandoor. Quick service and great family vibe."
  },
  {
    id: "rev-4",
    author: "Meenakshi Jain",
    area: "Dabri",
    rating: 5,
    text: "Loved that they accommodate Jain preparation easily. Authentic homestyle flavour without heavy oil."
  },
  {
    id: "rev-5",
    author: "Vikas Malhotra",
    area: "Dwarka Sector 2",
    rating: 5,
    text: "Ordered for a family dinner — Tawa Chaap and Paneer Lababdar were packed hot and tasted restaurant-fresh."
  },
  {
    id: "rev-6",
    author: "Neha Aggarwal",
    area: "Vashisth Park",
    rating: 5,
    text: "Clean dining space, polite staff, and super pocket-friendly combos for the whole family."
  }
];
