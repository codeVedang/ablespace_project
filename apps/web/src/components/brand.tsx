import { Hexagon } from "@phosphor-icons/react/dist/ssr";
import { cn as clsx } from "@/lib/classnames";

export function Brand({ compact = false, inverse = false }: { compact?: boolean; inverse?: boolean }) {
  return (
    <div className={clsx("brand-lockup", compact && "brand-lockup-compact", inverse && "brand-inverse")}>
      <span className="brand-symbol">
        <Hexagon size={19} weight="fill" />
      </span>
      {!compact && <span>Nexa</span>}
    </div>
  );
}
