import Link from "next/link";

type Props = {
  title: string;
  /** この画面で表示・操作するもの（要件 4.2） */
  items: string[];
  /** 他の画面への導線（要件 4.1） */
  links?: { href: string; label: string }[];
};

/** 実装前の画面に置く仮の表示。画面を作ったら差し替える */
export function ScreenPlaceholder({ title, items, links = [] }: Props) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-10">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-foreground/60">
        この画面はまだ仮です。以下を実装します。
      </p>
      <ul className="mt-4 list-disc space-y-1 pl-5">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {links.length > 0 && (
        <nav className="mt-8 flex flex-wrap gap-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg border border-foreground/20 px-4 py-2 hover:bg-foreground/5"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </main>
  );
}
