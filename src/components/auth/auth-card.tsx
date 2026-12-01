import type { ReactNode } from "react";

interface Props {
  title: string;
  form: ReactNode;
  github: ReactNode | null;
  footer: ReactNode;
}

export function AuthCard({ title, form, github, footer }: Props) {
  return (
    <div className="mx-auto mt-16 flex w-full max-w-[440px] flex-col gap-6 rounded-[10px] border border-border p-6 md:mt-24 md:p-10">
      <h1 className="font-display text-[32px] leading-tight font-semibold tracking-[-0.02em]">{title}</h1>
      {form}
      {github}
      <p className="text-sm text-muted-foreground">{footer}</p>
    </div>
  );
}
