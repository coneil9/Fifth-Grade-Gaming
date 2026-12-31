import { Suspense } from "react";
import { GAMES } from "../../games";
import PlayClient from "./play-client";

export function generateStaticParams() {
  return GAMES.map((g) => ({ id: g.id }));
}

async function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PlayClient id={id} />;
}

export default function Play({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading…</div>}>
      <Inner params={params} />
    </Suspense>
  );
}
