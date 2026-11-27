import { Bike, BookOpen, Dumbbell, Laptop, Scissors, Sparkles, Ticket, UtensilsCrossed, type LucideProps } from 'lucide-react';

const ICONES: Record<string, React.ComponentType<LucideProps>> = {
  alimentacao: UtensilsCrossed,
  'academias-saude': Dumbbell,
  transporte: Bike,
  educacao: BookOpen,
  'lazer-cultura': Ticket,
  servicos: Scissors,
  'lojas-tecnologia': Laptop,
};

const TONS = ['verde', 'turquesa', 'azul'] as const;
const TOM_FIXO: Record<string, (typeof TONS)[number]> = {
  alimentacao: 'verde',
  'academias-saude': 'turquesa',
  transporte: 'azul',
  educacao: 'azul',
  'lazer-cultura': 'verde',
  servicos: 'turquesa',
  'lojas-tecnologia': 'azul',
};

/** Tom de cor da paleta associado à categoria. */
export function tomCategoria(slug: string) {
  if (TOM_FIXO[slug]) return TOM_FIXO[slug];
  const hash = [...slug].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return TONS[hash % TONS.length];
}

export function CategoriaIcone({ slug, ...props }: { slug: string } & LucideProps) {
  const Icone = ICONES[slug] ?? Sparkles;
  return <Icone aria-hidden {...props} />;
}
