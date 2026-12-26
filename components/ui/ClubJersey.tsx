import { JerseyShape } from "@/components/ui/JerseyShape";

/** La camiseta de LosMo: las franjas de la app, de la más oscura a la más clara. */
export function ClubJersey({ size }: { size: number }) {
  return (
    <JerseyShape size={size} collar="#ffffff">
      {["#b23853", "#d4627a", "#efb3bf", "#f8d8de", "#ffffff"].map((color, i) => (
        <rect key={color} y={i * 9} width="48" height="9.2" fill={color} />
      ))}
    </JerseyShape>
  );
}
