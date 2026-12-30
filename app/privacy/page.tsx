import { getServerI18n } from "@/lib/i18n/server";

export default async function PrivacyPage() {
  const { t } = await getServerI18n();
  return (
    <main className="px-4 py-8 sm:px-6">
      <section className="panel mx-auto max-w-4xl p-6 md:p-10">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{t("legal.privacyTitle")}</h1>
        <p className="mt-6 text-sm leading-6 text-secondary md:text-base">{t("legal.privacyBody")}</p>
      </section>
    </main>
  );
}
