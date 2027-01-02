import { useEffect, useRef, useState } from "react";
import { HeartHandshake, Users } from "lucide-react";
import { axiosInstance } from "../lib/axios";

const countUpDuration = 2000;
const initialCounts = { accountsCreated: 0, acceptedConnections: 0 };

const statCards = [
  {
    key: "accountsCreated",
    label: "Accounts created",
    detail: "People who have joined Mayalu",
    icon: Users,
    tone: "bg-[#fcebf0] text-[#7b102f]",
  },
  {
    key: "acceptedConnections",
    label: "Accepted connections",
    detail: "Message requests accepted",
    icon: HeartHandshake,
    tone: "bg-[#fcebf0] text-[#7b102f]",
  },
];

const numberFormat = new Intl.NumberFormat();

const CommunityStats = () => {
  const sectionRef = useRef(null);
  const animationStarted = useRef(false);
  const [stats, setStats] = useState(null);
  const [displayedStats, setDisplayedStats] = useState(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [countUpComplete, setCountUpComplete] = useState(false);
  const [hasError, setHasError] = useState(false);
  const accountsCreated = stats?.accountsCreated;
  const acceptedConnections = stats?.acceptedConnections;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      setHasEnteredViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEnteredViewport(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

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

  useEffect(() => {
    if (
      accountsCreated === undefined ||
      acceptedConnections === undefined ||
      !hasEnteredViewport
    ) {
      return;
    }

    const targetStats = { accountsCreated, acceptedConnections };

    if (animationStarted.current) {
      setDisplayedStats(targetStats);
      setCountUpComplete(true);
      return;
    }

    animationStarted.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayedStats(targetStats);
      setCountUpComplete(true);
      return;
    }

    setDisplayedStats(initialCounts);
    const startTime = performance.now();
    let frameId;

    const animateCount = (timestamp) => {
      const progress = Math.min((timestamp - startTime) / countUpDuration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setDisplayedStats({
        accountsCreated: Math.floor(accountsCreated * easedProgress),
        acceptedConnections: Math.floor(acceptedConnections * easedProgress),
      });

      if (progress < 1) {
        frameId = window.requestAnimationFrame(animateCount);
      } else {
        setDisplayedStats(targetStats);
        setCountUpComplete(true);
      }
    };

    frameId = window.requestAnimationFrame(animateCount);
    return () => window.cancelAnimationFrame(frameId);
  }, [hasEnteredViewport, accountsCreated, acceptedConnections]);

  return (
    <section
      ref={sectionRef}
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
            >
              <span className={`flex size-10 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="size-5" />
              </span>
              <p
                className="mt-4 text-3xl font-extrabold tracking-[-0.04em] text-[#292521] tabular-nums"
                aria-live="off"
                aria-label={
                  stats
                    ? `${numberFormat.format(stats[key])} ${label.toLowerCase()}`
                    : undefined
                }
              >
                {stats
                  ? numberFormat.format(displayedStats?.[key] ?? 0)
                  : "—"}
                {countUpComplete && stats?.[key] > 0 ? "+" : ""}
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
