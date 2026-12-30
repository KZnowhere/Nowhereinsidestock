import { getServerI18n } from "@/lib/i18n/server";

export default async function DisclaimerPage() {
  const { t } = await getServerI18n();
  return (
    <main className="px-4 py-8 sm:px-6">
      <section className="panel mx-auto max-w-4xl p-6 md:p-10">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">{t("legal.disclaimerTitle")}</h1>
        <p className="mt-6 text-sm leading-6 text-secondary md:text-base">{t("legal.disclaimerBody")}</p>
      </section>
    </main>
  );
}
