import type { SVGProps } from "react";

export {
  Package as IconPackage,
  Store as IconStore,
  Link2 as IconLink,
  Timer as IconTimer,
  BarChart3 as IconChart,
  CreditCard as IconCreditCard,
  ShoppingBag as IconBag,
} from "lucide-react";

type IconProps = SVGProps<SVGSVGElement>;

function icon(paths: React.ReactNode): React.FC<IconProps> & { displayName?: string } {
  const Icon: React.FC<IconProps> = ({ className, ...props }) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {paths}
    </svg>
  );
  return Icon;
}

// ── Telegram paper plane ─────────────────────────────────────────────────────
export const IconTelegram = icon(
  <>
    <path d="M21 3L2 9.5L11 13.5L15 21L21 3Z" />
    <path d="M11 13.5L14 11" />
  </>,
);
IconTelegram.displayName = "IconTelegram";

// ── 5-petal flower with stem ─────────────────────────────────────────────────
export const IconFlower = icon(
  <>
    <ellipse cx="12" cy="6.5" rx="1.5" ry="3" />
    <ellipse cx="12" cy="6.5" rx="1.5" ry="3" transform="rotate(72 12 9.5)" />
    <ellipse cx="12" cy="6.5" rx="1.5" ry="3" transform="rotate(144 12 9.5)" />
    <ellipse cx="12" cy="6.5" rx="1.5" ry="3" transform="rotate(216 12 9.5)" />
    <ellipse cx="12" cy="6.5" rx="1.5" ry="3" transform="rotate(288 12 9.5)" />
    <circle cx="12" cy="9.5" r="2" />
    <path d="M12 11.5v9" />
  </>,
);
IconFlower.displayName = "IconFlower";

// ── Two-tier layer cake ──────────────────────────────────────────────────────
export const IconCake = icon(
  <>
    <path d="M3 22h18v-5H3v5z" />
    <path d="M6 17h12v-4H6v4z" />
    <path d="M6 13Q7.5 11.5 9 13Q10.5 11.5 12 13Q13.5 11.5 15 13Q16.5 11.5 18 13" />
    <path d="M12 9v4" />
    <path d="M12 7C11 7 10 8 10 9C10 10.2 11 11 12 11C13 11 14 10.2 14 9C14 8 13 7 12 7Z" />
  </>,
);
IconCake.displayName = "IconCake";

// ── Diamond ring ─────────────────────────────────────────────────────────────
export const IconRing = icon(
  <>
    <circle cx="12" cy="17" r="5" />
    <path d="M8 12L12 6L16 12L12 15Z" />
    <path d="M8 12L16 12" />
  </>,
);
IconRing.displayName = "IconRing";

// ── Lit candle ───────────────────────────────────────────────────────────────
export const IconCandle = icon(
  <>
    <rect x="8" y="12" width="8" height="9" rx="2" />
    <path d="M12 8v4" />
    <path d="M12 5C11 5 10 6 10 7C10 8.2 11 8.8 12 8.8C13 8.8 14 8.2 14 7C14 6 13 5 12 5Z" />
  </>,
);
IconCandle.displayName = "IconCandle";

// ── Cupcake with frosting ────────────────────────────────────────────────────
export const IconCupcake = icon(
  <>
    <path d="M6 22h12l2-8H4l2 8z" />
    <path d="M4 14C5 12 7 10 9 9.5C10 9 11 8 12 8C13 8 14 9 15 9.5C17 10 19 12 20 14" />
    <path d="M12 8C12 8 11 6.5 12 5.5C13 6.5 12 8 12 8" />
  </>,
);
IconCupcake.displayName = "IconCupcake";

// ── Leaf with vein ───────────────────────────────────────────────────────────
export const IconLeaf = icon(
  <>
    <path d="M12 21v-9" />
    <path d="M12 12C12 12 18 9 18 4C14 3 9 6 9 10C9 12 12 12 12 12Z" />
    <path d="M12 12C13.5 9.5 15 7 15.5 4.5" />
  </>,
);
IconLeaf.displayName = "IconLeaf";
