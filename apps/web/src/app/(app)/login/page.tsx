import { auth } from "@shop-app/auth";
import { countUsers } from "@shop-app/db/cms";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/dashboard/login-form";
import { PadasLogo } from "@/components/store/logo";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/dashboard");
  // The first account becomes the admin; after that, admins add people from the Team page.
  const firstRun = (await countUsers()) === 0;
  return (
    <main className="grid min-h-svh bg-background p-3 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden rounded-2xl bg-ink lg:block">
        <Image src="/store/images/NmyRMrP7J9zTBW31kc4ezVJKmo.webp" alt="" fill priority sizes="50vw" className="object-cover object-[35%_10%]" />
      </div>
      <div className="flex flex-col items-center justify-center gap-8 p-3">
        <PadasLogo className="h-24 w-auto" />
        <LoginForm firstRun={firstRun} />
      </div>
    </main>
  );
}
