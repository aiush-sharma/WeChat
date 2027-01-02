import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Camera,
  Heart,
  LockKeyhole,
  MapPin,
  Menu,
  MessageCircle,
  Sparkles,
  Star,
  Video,
  X,
} from "lucide-react";

const demoProfiles = [
  {
    name: "Sana",
    age: 26,
    city: "Kathmandu",
    bio: "Slow mornings, long walks, and finding the best momo spot in town.",
    interests: ["Coffee", "Hiking", "Live music"],
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Aarav",
    age: 28,
    city: "Lalitpur",
    bio: "Usually planning my next trip or trying a recipe I saw online.",
    interests: ["Travel", "Cooking", "Books"],
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Mira",
    age: 25,
    city: "Bhaktapur",
    bio: "Artist, amateur gardener, and enthusiastic playlist curator.",
    interests: ["Art", "Plants", "Podcasts"],
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
  },
];

const features = [
  {
    icon: MessageCircle,
    title: "Meet beyond the swipe",
    description:
      "Discover people nearby and get a feel for who they are before you say hello.",
    color: "bg-[#fff0e8] text-[#e96746]",
  },
  {
    icon: Camera,
    title: "Show up as yourself",
    description:
      "Share the interests, photos, and little details that make your profile yours.",
    color: "bg-[#f3edff] text-[#8264c7]",
  },
  {
    icon: Video,
    title: "Take it at your pace",
    description:
      "Start with a message, keep chatting, and move to a call when it feels right.",
    color: "bg-[#e9f5ee] text-[#438c65]",
  },
];

const steps = [
  ["01", "Make a profile", "Add a photo and the details you want people to know."],
  ["02", "Discover people", "Browse profiles and find someone who catches your eye."],
  ["03", "Start a conversation", "Send a hello and let the connection grow naturally."],
];

const sampleReviews = [
  {
    name: "Riya M.",
    detail: "Sample member story",
    quote:
      "I liked that I could take my time, read someone's profile, and start with a real conversation.",
    initials: "R",
    color: "bg-[#f4d6c6] text-[#8b4e38]",
  },
  {
    name: "Aman K.",
    detail: "Sample member story",
    quote:
      "The app feels warm and simple. It made meeting someone new feel a lot less awkward.",
    initials: "A",
    color: "bg-[#dcd2f0] text-[#604c8a]",
  },
  {
    name: "Mina T.",
    detail: "Sample member story",
    quote:
      "We started talking about music and ended up on our first coffee date the next week.",
    initials: "M",
    color: "bg-[#d2e7d6] text-[#477353]",
  },
];

const DiscoveryDemo = () => {
  const [profileIndex, setProfileIndex] = useState(0);
  const [demoMessage, setDemoMessage] = useState("");
  const profile = demoProfiles[profileIndex];

  const showNextProfile = (liked) => {
    setDemoMessage(
      liked
        ? `Demo like sent to ${profile.name}. Create a profile to meet people for real.`
        : "No worries. Here is someone else to discover.",
    );
    setProfileIndex((index) => (index + 1) % demoProfiles.length);
  };

  return (
    <div
      id="discover"
      className="scroll-mt-24 rounded-[30px] border border-white bg-white/80 p-3 shadow-[0_28px_90px_rgba(91,65,48,0.16)] backdrop-blur sm:p-5"
    >
      <div className="flex items-center justify-between px-2 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#dd6849]">
            Mayalu discover
          </p>
          <h2 className="mt-1 text-lg font-extrabold tracking-[-0.03em]">
            Your next hello
          </h2>
        </div>
        <span className="rounded-full bg-[#fff1e9] px-3 py-1.5 text-[11px] font-bold text-[#a4533a]">
          Demo preview
        </span>
      </div>

      <article className="relative isolate min-h-[440px] overflow-hidden rounded-[24px] bg-[#d6b49f] sm:min-h-[490px]">
        <img
          key={profile.image}
          src={profile.image}
          alt={`Sample profile of ${profile.name}`}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/10 via-transparent to-black/80" />
        <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
          <span className="rounded-full bg-black/30 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            1 of 3 profiles
          </span>
          <span className="flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1.5 text-[11px] font-bold text-[#49413c]">
            <BadgeCheck className="size-3.5 text-[#3d9b70]" />
            Sample profile
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h3 className="text-3xl font-extrabold tracking-[-0.04em]">
                {profile.name}, {profile.age}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-white/90">
                <MapPin className="size-4" />
                {profile.city}
              </p>
            </div>
            <span className="mb-1 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold backdrop-blur">
              Looking to connect
            </span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/90">
            {profile.bio}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-white/35 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </article>

      <div className="flex items-center justify-center gap-5 py-4">
        <button
          type="button"
          onClick={() => showNextProfile(false)}
          className="flex size-12 items-center justify-center rounded-full border border-[#eee2da] bg-white text-[#897c73] shadow-sm transition hover:-translate-y-1 hover:border-[#d7c2b5] hover:text-[#514a45]"
          aria-label="Pass on sample profile"
          title="Pass"
        >
          <X className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => showNextProfile(true)}
          className="flex size-14 items-center justify-center rounded-full bg-[#ec6847] text-white shadow-[0_8px_20px_rgba(219,103,71,0.28)] transition hover:-translate-y-1 hover:bg-[#d95738]"
          aria-label="Like sample profile"
          title="Like"
        >
          <Heart className="size-6 fill-current" />
        </button>
      </div>
      <p className="min-h-5 px-2 text-center text-xs text-[#8c8179]" aria-live="polite">
        {demoMessage || "Try the demo buttons. No account or action is saved."}
      </p>
    </div>
  );
};

const LandingPage = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen overflow-hidden bg-[#fffaf6] text-[#272421]">
      <header className="sticky top-0 z-40 border-b border-[#eee5de] bg-[#fffaf6]/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5"
            aria-label="Mayalu home"
            onClick={closeMenu}
          >
            <span className="flex size-10 items-center justify-center rounded-[14px] bg-[#ec6847] text-white shadow-[0_6px_16px_rgba(219,103,71,0.22)]">
              <Heart className="size-5 fill-current" />
            </span>
            <span className="text-[22px] font-extrabold tracking-[-0.06em]">
              mayalu
            </span>
          </Link>

          <nav className="hidden items-center gap-9 text-[14px] font-semibold text-[#514a45] md:flex">
            <a className="transition hover:text-[#d85b3c]" href="#discover">
              Discover
            </a>
            <a className="transition hover:text-[#d85b3c]" href="#how-it-works">
              How it works
            </a>
            <a className="transition hover:text-[#d85b3c]" href="#reviews">
              Reviews
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-full px-4 py-2.5 text-sm font-bold text-[#514a45] transition hover:bg-[#f5eee8]"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-[#ec6847] px-5 py-3 text-sm font-bold text-white shadow-[0_7px_18px_rgba(219,103,71,0.2)] transition hover:-translate-y-0.5 hover:bg-[#d95738]"
            >
              Get started <ArrowRight className="size-4" />
            </Link>
          </div>

          <button
            type="button"
            className="flex size-10 items-center justify-center rounded-full border border-[#eee5de] text-[#514a45] md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {menuOpen && (
          <nav className="border-t border-[#eee5de] bg-[#fffaf6] px-5 py-4 md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              <a className="rounded-xl px-3 py-3 font-semibold" href="#discover" onClick={closeMenu}>
                Discover
              </a>
              <a
                className="rounded-xl px-3 py-3 font-semibold"
                href="#how-it-works"
                onClick={closeMenu}
              >
                How it works
              </a>
              <a className="rounded-xl px-3 py-3 font-semibold" href="#reviews" onClick={closeMenu}>
                Reviews
              </a>
              <div className="mt-2 flex gap-3 border-t border-[#eee5de] pt-4">
                <Link
                  to="/login"
                  className="flex-1 rounded-full border border-[#e8dcd3] px-4 py-3 text-center font-bold"
                  onClick={closeMenu}
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 rounded-full bg-[#ec6847] px-4 py-3 text-center font-bold text-white"
                  onClick={closeMenu}
                >
                  Get started
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main>
        <section className="relative isolate">
          <div className="pointer-events-none absolute -right-36 -top-32 -z-10 size-[520px] rounded-full bg-[#f7dfd1] opacity-60 blur-3xl" />
          <div className="pointer-events-none absolute -left-48 top-56 -z-10 size-[440px] rounded-full bg-[#f3e8df] opacity-70 blur-3xl" />

          <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:py-24">
            <div className="max-w-[620px]">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#f1ddd1] bg-white/80 px-4 py-2 text-sm font-semibold text-[#a4533a] shadow-sm">
                <Sparkles className="size-4 text-[#ec6847]" />
                Dating, with more heart and less pressure
              </div>
              <h1 className="font-serif text-[clamp(3.3rem,7vw,5.7rem)] leading-[0.98] tracking-[-0.055em] text-[#292521]">
                Meet someone
                <br />
                new. Make it
                <br />
                <span className="text-[#e76b4c]">meaningful.</span>
              </h1>
              <p className="mt-7 max-w-[500px] text-lg leading-8 text-[#716861] sm:text-xl">
                Discover people who catch your eye, find the little things you
                have in common, and start a conversation at your own pace.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/signup"
                  className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#ec6847] px-7 text-base font-bold text-white shadow-[0_12px_24px_rgba(219,103,71,0.22)] transition hover:-translate-y-0.5 hover:bg-[#d95738]"
                >
                  Create your free profile <ArrowRight className="size-5" />
                </Link>
                <a
                  href="#discover"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-[#e7d9d0] bg-white/70 px-7 text-base font-bold text-[#514a45] transition hover:border-[#d7b6a6] hover:bg-white"
                >
                  Try the demo <ArrowDown className="size-4" />
                </a>
              </div>
              <div className="mt-8 flex items-center gap-3 text-sm text-[#766d66]">
                <div className="flex -space-x-2">
                  <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#fffaf6] bg-[#eebd9d] text-[11px] font-bold text-[#743f2f]">
                    S
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#fffaf6] bg-[#d9c9ee] text-[11px] font-bold text-[#594279]">
                    A
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-full border-2 border-[#fffaf6] bg-[#c4ddcb] text-[11px] font-bold text-[#3d6849]">
                    M
                  </span>
                </div>
                <span>Sample profiles · Demo likes don&apos;t leave this page.</span>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[560px] py-8 sm:py-12">
              <DiscoveryDemo />
            </div>
          </div>
        </section>

        <section className="border-y border-[#eee5de] bg-white/75">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-8 md:grid-cols-[1.15fr_2fr] md:items-center md:py-9">
            <p className="max-w-sm text-sm font-extrabold uppercase leading-6 tracking-[0.08em] text-[#716861]">
              Made for real conversations, at your own pace
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm font-semibold text-[#665d56] sm:grid-cols-4">
              <div className="flex items-center gap-2">
                <MessageCircle className="size-4 text-[#e76b4c]" />
                One-to-one chats
              </div>
              <div className="flex items-center gap-2">
                <Camera className="size-4 text-[#a17ad4]" />
                Shared moments
              </div>
              <div className="flex items-center gap-2">
                <Video className="size-4 text-[#5e9d72]" />
                Voice & video
              </div>
              <div className="flex items-center gap-2">
                <LockKeyhole className="size-4 text-[#d48c49]" />
                Your boundaries
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#dc6849]">
                Dating, your way
              </p>
              <h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
                Chemistry starts with being yourself.
              </h2>
              <p className="mt-4 text-lg leading-8 text-[#766d66]">
                Discover people, share what you care about, and start with a
                conversation that feels natural.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {features.map(({ icon: Icon, title, description, color }) => (
                <article
                  className="group rounded-[24px] border border-[#eee5de] bg-white p-7 shadow-[0_8px_24px_rgba(91,65,48,0.04)] transition hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(91,65,48,0.1)]"
                  key={title}
                >
                  <span className={`flex size-12 items-center justify-center rounded-2xl ${color}`}>
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-6 text-xl font-bold tracking-[-0.03em]">
                    {title}
                  </h3>
                  <p className="mt-3 leading-7 text-[#766d66]">{description}</p>
                  <a
                    href="#how-it-works"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#d85b3c] transition group-hover:gap-3"
                  >
                    Explore Mayalu <ArrowRight className="size-4" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="scroll-mt-24 bg-[#fff3eb] px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#dc6849]">
                Sample community reviews
              </p>
              <h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
                The best part is who you meet.
              </h2>
              <p className="mt-4 text-base leading-7 text-[#766d66]">
                Placeholder stories for the Mayalu demo. Replace these with
                verified member reviews when they are available.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {sampleReviews.map((review) => (
                <figure
                  key={review.name}
                  className="flex h-full flex-col rounded-[24px] border border-[#f1e4dc] bg-white p-6 shadow-[0_8px_24px_rgba(91,65,48,0.04)]"
                >
                  <div className="flex gap-1 text-[#e69444]" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star key={index} className="size-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-5 flex-1 text-[15px] leading-7 text-[#5f5650]">
                    “{review.quote}”
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-[#f2ebe6] pt-5">
                    <span
                      className={`flex size-11 items-center justify-center rounded-full text-sm font-extrabold ${review.color}`}
                    >
                      {review.initials}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-[#3d3732]">
                        {review.name}
                      </span>
                      <span className="text-xs text-[#8c8179]">{review.detail}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-24 bg-[#292521] px-5 py-20 text-white sm:px-8 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#f4a184]">
                No rush, no script
              </p>
              <h2 className="mt-4 max-w-lg font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
                Your dating life, on your terms.
              </h2>
              <p className="mt-5 max-w-lg leading-7 text-white/65">
                Create a profile, find people you are curious about, and choose
                when you are ready to say hello.
              </p>
              <Link
                to="/signup"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-bold text-[#292521] transition hover:bg-[#f9e9df]"
              >
                Create your profile <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {steps.map(([number, title, description]) => (
                <article
                  key={number}
                  className="rounded-[22px] border border-white/10 bg-white/[0.06] p-5 sm:p-6"
                >
                  <span className="text-sm font-extrabold tracking-[0.12em] text-[#f4a184]">
                    {number}
                  </span>
                  <h3 className="mt-7 text-lg font-bold">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/60">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="your-space" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-[30px] bg-[#f4e5da] px-7 py-10 sm:px-12 sm:py-14 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-[#a4533a]">
                Your next connection starts here
              </p>
              <h2 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
                Ready to meet someone new?
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-[#71645b]">
                Join Mayalu and start discovering people who share your kind of
                spark.
              </p>
            </div>
            <Link
              to="/signup"
              className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#ec6847] px-7 py-4 font-bold text-white shadow-[0_10px_22px_rgba(219,103,71,0.2)] transition hover:-translate-y-0.5 hover:bg-[#d95738]"
            >
              Get started free <ArrowRight className="size-5" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#eee5de] bg-white/70 px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-[#766d66] sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-[#332d28]">
            <Heart className="size-4 fill-[#ec6847] text-[#ec6847]" />
            mayalu
          </Link>
          <p>Sample demo experience. Find a connection that feels like you.</p>
          <div className="flex gap-5 font-semibold">
            <Link className="transition hover:text-[#d85b3c]" to="/login">
              Log in
            </Link>
            <Link className="transition hover:text-[#d85b3c]" to="/signup">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
