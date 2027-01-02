import { Suspense } from "react";
import StudentClient from "./student-client";

// Never cache — always serve fresh so iPads can't get stuck on an old build
export const revalidate = 0;

async function Inner({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <StudentClient code={code.toUpperCase()} />;
}

export default function Page({ params }: { params: Promise<{ code: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading…</div>}>
      <Inner params={params} />
    </Suspense>
  );
}
