import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70dvh] flex-col justify-center px-[18px]">
      <h1 className="px-1 font-[family-name:var(--font-display)] text-[32px] leading-tight font-normal">
        Esto ya no está.
      </h1>
      <p className="mt-3 px-1 text-[14px] text-muted">
        Puede que alguien haya eliminado el gasto o la persona que buscás.
      </p>
      <Link
        href="/gastos"
        className="mt-6 rounded-[14px] bg-wine px-4 py-[17px] text-center text-[15px] font-semibold text-onwine"
      >
        Ir a Gastos
      </Link>
    </div>
  );
}
