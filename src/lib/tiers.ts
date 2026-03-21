export interface Tier {
  name: string;
  slug: string;
  minPoints: number;
  maxPoints: number;
  discount: number;
  dalChawalPerk: string;
  icon: string;
  color: string;
}

export const tiers: Tier[] = [
  {
    name: "Home Cook",
    slug: "home-cook",
    minPoints: 0,
    maxPoints: 9,
    discount: 0,
    dalChawalPerk: "",
    icon: "🥄",
    color: "#999",
  },
  {
    name: "Regular Cook",
    slug: "regular-cook",
    minPoints: 10,
    maxPoints: 24,
    discount: 10,
    dalChawalPerk: "",
    icon: "🍳",
    color: "#E8572A",
  },
  {
    name: "Confident Cook",
    slug: "confident-cook",
    minPoints: 25,
    maxPoints: 49,
    discount: 20,
    dalChawalPerk: "Free dal-chawal once a month",
    icon: "🥘",
    color: "#D97706",
  },
  {
    name: "Home Chef",
    slug: "home-chef",
    minPoints: 50,
    maxPoints: 99,
    discount: 30,
    dalChawalPerk: "Free dal-chawal every week",
    icon: "👨‍🍳",
    color: "#2A7A4B",
  },
  {
    name: "Master Chef",
    slug: "master-chef",
    minPoints: 100,
    maxPoints: Infinity,
    discount: 50,
    dalChawalPerk: "Free dal-chawal with every order",
    icon: "👑",
    color: "#7C3AED",
  },
];

export function getTier(points: number): Tier {
  return tiers.find((t) => points >= t.minPoints && points <= t.maxPoints) || tiers[0];
}

export function getNextTier(points: number): Tier | null {
  const current = getTier(points);
  const idx = tiers.indexOf(current);
  return idx < tiers.length - 1 ? tiers[idx + 1] : null;
}

export function pointsToNextTier(points: number): number {
  const next = getNextTier(points);
  return next ? next.minPoints - points : 0;
}
