export interface DishLocal {
  id: string;
  name: string;
  slug: string;
  day: string;
  description: string;
  cookTime: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre: number;
  basePrice: number;
  premiumPrice: number;
  isPremium: boolean;
  cuisine: string;
  difficulty: string;
  serves: number;
  pouches: { color: string; label: string; contents: string }[];
  ingredients: string[];
  allergens: string[];
}

export const dishes: DishLocal[] = [
  {
    id: "dal-tadka",
    name: "Dal Tadka",
    slug: "dal-tadka",
    day: "Monday",
    description:
      "Restaurant-style toor dal with smoky tadka. Dal arrives pre-soaked overnight — you pressure-cook it fresh yourself (3 whistles). Genuinely home-cooked dal, not reheated.",
    cookTime: 30,
    calories: 410,
    protein: 22,
    carbs: 48,
    fat: 10,
    fibre: 12,
    basePrice: 120,
    premiumPrice: 180,
    isPremium: false,
    cuisine: "North Indian",
    difficulty: "Easy",
    serves: 1,
    pouches: [
      { color: "#DC2626", label: "Open first", contents: "Tadka spices + ghee" },
      { color: "#F59E0B", label: "Add second", contents: "Tomato purée + masala" },
      { color: "#E8572A", label: "Main ingredient", contents: "Pre-soaked toor dal" },
      { color: "#16A34A", label: "Finish", contents: "Fresh coriander + lemon" },
    ],
    ingredients: ["Toor dal (pre-soaked)", "Ghee", "Cumin seeds", "Mustard seeds", "Dried red chillies", "Garlic", "Onion", "Tomato purée", "Turmeric", "Red chilli powder", "Salt", "Fresh coriander", "Lemon"],
    allergens: ["None"],
  },
  {
    id: "paneer-butter-masala",
    name: "Paneer Butter Masala",
    slug: "paneer-butter-masala",
    day: "Tuesday",
    description:
      "Creamy tomato-butter gravy with fresh paneer cubes. The base arrives pre-chopped raw — you sauté it yourself. Pre-mixed butter masala spice blend included.",
    cookTime: 22,
    calories: 520,
    protein: 18,
    carbs: 38,
    fat: 22,
    fibre: 4,
    basePrice: 180,
    premiumPrice: 180,
    isPremium: false,
    cuisine: "North Indian",
    difficulty: "Easy",
    serves: 1,
    pouches: [
      { color: "#DC2626", label: "Open first", contents: "Whole spices + oil" },
      { color: "#F59E0B", label: "Add second", contents: "Tomato purée + masala blend" },
      { color: "#E8572A", label: "Main ingredient", contents: "Paneer 100g" },
      { color: "#16A34A", label: "Finish", contents: "Cream + kasuri methi + coriander" },
    ],
    ingredients: ["Paneer (100g)", "Butter", "Oil", "Bay leaf", "Cardamom", "Cloves", "Onion paste", "Tomato purée", "Cashew paste", "Butter masala blend", "Cream", "Kasuri methi", "Coriander"],
    allergens: ["Dairy", "Nuts (cashew)"],
  },
  {
    id: "chole-bhature",
    name: "Chole Bhature",
    slug: "chole-bhature",
    day: "Wednesday",
    description:
      "Weekend favourite on a weeknight. Chickpeas pre-soaked overnight — you cook them fresh in the masala. Bhature dough pre-portioned and ready to roll and fry.",
    cookTime: 35,
    calories: 560,
    protein: 19,
    carbs: 72,
    fat: 14,
    fibre: 10,
    basePrice: 120,
    premiumPrice: 180,
    isPremium: false,
    cuisine: "North Indian",
    difficulty: "Medium",
    serves: 1,
    pouches: [
      { color: "#DC2626", label: "Open first", contents: "Oil + whole spices" },
      { color: "#F59E0B", label: "Add second", contents: "Chole masala blend" },
      { color: "#E8572A", label: "Main ingredient", contents: "Pre-soaked chickpeas" },
      { color: "#16A34A", label: "Finish", contents: "Garnish + onion rings" },
    ],
    ingredients: ["Chickpeas (pre-soaked)", "Oil", "Bay leaf", "Cinnamon", "Cloves", "Onion", "Ginger-garlic paste", "Tomato purée", "Chole masala", "Amchur", "Onion rings", "Coriander", "Green chilli", "Bhature dough"],
    allergens: ["Gluten"],
  },
  {
    id: "palak-paneer",
    name: "Palak Paneer",
    slug: "palak-paneer",
    day: "Thursday",
    description:
      "Iron-rich spinach gravy with paneer. Spinach arrives pre-blanched and puréed — the hardest part is already done. High protein, nutritionist's favourite.",
    cookTime: 22,
    calories: 480,
    protein: 20,
    carbs: 32,
    fat: 24,
    fibre: 6,
    basePrice: 180,
    premiumPrice: 180,
    isPremium: false,
    cuisine: "North Indian",
    difficulty: "Easy",
    serves: 1,
    pouches: [
      { color: "#DC2626", label: "Open first", contents: "Oil + whole spices" },
      { color: "#F59E0B", label: "Add second", contents: "Blanched spinach purée + masala" },
      { color: "#E8572A", label: "Main ingredient", contents: "Paneer 80g" },
      { color: "#16A34A", label: "Finish", contents: "Cream + kasuri methi" },
    ],
    ingredients: ["Paneer (80g)", "Spinach purée (pre-blanched)", "Oil", "Cumin seeds", "Garlic", "Green chilli", "Onion", "Ginger", "Garam masala", "Cream", "Kasuri methi", "Salt"],
    allergens: ["Dairy"],
  },
  {
    id: "aloo-matar",
    name: "Aloo Matar",
    slug: "aloo-matar",
    day: "Friday",
    description:
      "The budget hero. Comforting potato and peas curry — simple, fast, filling. Pre-peeled and cubed potatoes, pre-shelled peas. The dish students order most.",
    cookTime: 22,
    calories: 380,
    protein: 11,
    carbs: 52,
    fat: 10,
    fibre: 8,
    basePrice: 120,
    premiumPrice: 180,
    isPremium: false,
    cuisine: "North Indian",
    difficulty: "Easy",
    serves: 1,
    pouches: [
      { color: "#DC2626", label: "Open first", contents: "Oil + cumin" },
      { color: "#F59E0B", label: "Add second", contents: "Masala blend" },
      { color: "#E8572A", label: "Main ingredient", contents: "Potato + peas" },
      { color: "#16A34A", label: "Finish", contents: "Coriander garnish" },
    ],
    ingredients: ["Potato (pre-peeled, cubed)", "Green peas (pre-shelled)", "Oil", "Cumin seeds", "Onion", "Ginger-garlic paste", "Tomato", "Turmeric", "Red chilli powder", "Garam masala", "Coriander", "Salt"],
    allergens: ["None"],
  },
];
