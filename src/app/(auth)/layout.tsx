import Image from "next/image";
import { redirect } from "next/navigation";

import { getServerUser } from "@/src/features/auth/session.server";

export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getServerUser();
  if (user) {
    redirect("/");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B3B36] px-4 py-10 sm:px-6">
      <Image
        src="/auth.jpg"
        alt="منصة التعليم"
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[#0B3B36]/30 bg-linear-to-br from-[#0E4A44]/35 via-[#0B3B36]/30 to-[#072925]/45"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 start-[10%] size-80 rounded-full bg-[#22B5A7]/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 end-[10%] size-80 rounded-full bg-[#008075]/25 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-xl rounded-[28px] border border-white/25 bg-white/95 p-6 shadow-[0_28px_72px_rgba(0,0,0,0.32)] backdrop-blur-md sm:p-9">
        {children}
      </div>
    </main>
  );
}
