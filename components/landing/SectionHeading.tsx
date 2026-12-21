import type { JSX } from "react";

type Props = {
  id: string;
  title: string;
  description?: string;
  note?: string;
};

export function SectionHeading({ id, title, description, note }: Props): JSX.Element {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-h2 font-semibold text-foreground" id={id}>
        {title}
      </h2>
      {description ? (
        <p className="mt-2 text-body text-muted-foreground">{description}</p>
      ) : null}
      {note ? (
        <p className="mt-2 text-caption text-muted-foreground">{note}</p>
      ) : null}
    </div>
  );
}