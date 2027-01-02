import { useEffect, useState } from "react";
import { HeartHandshake, Users } from "lucide-react";
import { axiosInstance } from "../lib/axios";

const statCards = [
  {
    key: "accountsCreated",
    label: "Accounts created",
    detail: "People who have joined Mayalu",
    icon: Users,
    tone: "bg-[#fff0e8] text-[#dc6849]",
  },
  {
    key: "acceptedConnections",
    label: "Accepted connections",
    detail: "Message requests accepted",
    icon: HeartHandshake,
    tone: "bg-[#e9f5ee] text-[#438c65]",
  },
];

const numberFormat = new Intl.NumberFormat();

const CommunityStats = () => {
  const [stats, setStats] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      try {
        const { data } = await axiosInstance.get("/stats");
        if (
          !Number.isSafeInteger(data?.accountsCreated) ||
          !Number.isSafeInteger(data?.acceptedConnections)
        ) {
          throw new Error("Community stats response is invalid");
        }
        if (active) {
          setStats(data);
          setHasError(false);
        }
      } catch (error) {
        console.error("Unable to load community stats:", error);
        if (active) setHasError(true);
      }
    };

    loadStats();
    const intervalId = window.setInterval(loadStats, 60_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <section
      className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12"
      aria-labelledby="community-stats-title"
    >
      <div className="grid gap-8 rounded-[28px] border border-[#eee5de] bg-white p-6 shadow-[0_12px_38px_rgba(91,65,48,0.06)] sm:p-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#eef6ef] px-3 py-1.5 text-xs font-bold text-[#518260]">
            <span className="size-2 animate-pulse rounded-full bg-[#69a879]" />
            Live community
          </div>
          <h2
            id="community-stats-title"
            className="mt-4 font-serif text-3xl tracking-[-0.04em] sm:text-4xl"
          >
            Little hellos add up.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-[#766d66]">
            Real totals from Mayalu accounts and accepted message requests.
            Counts refresh every minute.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {statCards.map(({ key, label, detail, icon: Icon, tone }) => (
            <article
              key={key}
              className="rounded-2xl border border-[#f1e9e3] bg-[#fffdfb] p-5"
              aria-live="polite"
            >
              <span className={`flex size-10 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="size-5" />
              </span>
              <p className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-[#292521] tabular-nums">
                {stats ? numberFormat.format(stats[key]) : "—"}
              </p>
              <p className="mt-1 text-sm font-bold text-[#514a45]">{label}</p>
              <p className="mt-1 text-xs text-[#8c8179]">{detail}</p>
            </article>
          ))}
        </div>

        {hasError && (
          <p className="text-sm text-[#9b503d] lg:col-start-2">
            Live totals are temporarily unavailable. Please try again later.
          </p>
        )}
      </div>
    </section>
  );
};

export default CommunityStats;
