import {
  LayoutGrid,
  PanelsTopLeft,
  Columns3,
  Armchair,
  Award,
  Shapes,
  TreeDeciduous,
} from "lucide-react";

// ==========================================
// CATEGORY NAMES
// ==========================================

export const CATEGORY_NAMES = {
  ALL: "All Items",
  BACKDROP: "Backdrop Panel",
  PILLARS: "Pillars",
  SOFA: "Wedding & VIP Sofa",
  BRASS: "Props Brass",
  FIBER: "Fiber Materials",
  WOODEN: "Wooden Props",
};

// ==========================================
// CATEGORY LIST
// ==========================================

export const categories = [
  {
    name: CATEGORY_NAMES.ALL,
    icon: LayoutGrid,
  },
  {
    name: CATEGORY_NAMES.BACKDROP,
    icon: PanelsTopLeft,
  },
  {
    name: CATEGORY_NAMES.PILLARS,
    icon: Columns3,
  },
  {
    name: CATEGORY_NAMES.SOFA,
    icon: Armchair,
  },
  {
    name: CATEGORY_NAMES.BRASS,
    icon: Award,
  },
  {
    name: CATEGORY_NAMES.FIBER,
    icon: Shapes,
  },
  {
    name: CATEGORY_NAMES.WOODEN,
    icon: TreeDeciduous,
  },
];