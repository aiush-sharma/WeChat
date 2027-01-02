import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  Camera,
  Heart,
  LockKeyhole,
  Menu,
  MessageCircle,
  Sparkles,
  Video,
  X,
} from "lucide-react";

const features = [
  {
    icon: MessageCircle,
    title: "Start with a hello",
    description:
      "Find someone interesting and make the first move with a simple message.",
    color: "bg-[#fff0e8] text-[#e96746]",
  },
  {
    icon: Camera,
    title: "Share little moments",
    description:
      "Put a bit of your world out there with photos, posts, and everyday updates.",
    color: "bg-[#f3edff] text-[#8264c7]",
  },
  {
    icon: Video,
    title: "Make it feel closer",
    description:
      "When the conversation is flowing, take it up a notch with a voice or video call.",
    color: "bg-[#e9f5ee] text-[#438c65]",
  },
];

const steps = [
  ["01", "Make your profile yours", "Add a photo and a few details that feel like you."],
  ["02", "Meet someone new", "Browse people and discover a conversation worth starting."],
  ["03", "See where it goes", "Chat, share a moment, or say hello face to face."],
];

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
            <a className="transition hover:text-[#d85b3c]" href="#features">
              Discover
            </a>
            <a className="transition hover:text-[#d85b3c]" href="#how-it-works">
              How it works
            </a>
            <a className="transition hover:text-[#d85b3c]" href="#your-space">
              Your space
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
              <a className="rounded-xl px-3 py-3 font-semibold" href="#features" onClick={closeMenu}>
                Discover
              </a>
              <a
                className="rounded-xl px-3 py-3 font-semibold"
                href="#how-it-works"
                onClick={closeMenu}
              >
                How it works
              </a>
              <a className="rounded-xl px-3 py-3 font-semibold" href="#your-space" onClick={closeMenu}>
                Your space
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
                A little more human, a little less scrolling
              </div>
              <h1 className="font-serif text-[clamp(3.3rem,7vw,5.7rem)] leading-[0.98] tracking-[-0.055em] text-[#292521]">
                Find your
                <br />
                people. <span className="text-[#e76b4c]">Feel</span>
                <br />
                a little closer.
              </h1>
              <p className="mt-7 max-w-[500px] text-lg leading-8 text-[#716861] sm:text-xl">
                New conversations, shared moments, and connections that grow at
                your pace. Your next good hello starts here.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/signup"
                  className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#ec6847] px-7 text-base font-bold text-white shadow-[0_12px_24px_rgba(219,103,71,0.22)] transition hover:-translate-y-0.5 hover:bg-[#d95738]"
                >
                  Meet someone new <ArrowRight className="size-5" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-[#e7d9d0] bg-white/70 px-7 text-base font-bold text-[#514a45] transition hover:border-[#d7b6a6] hover:bg-white"
                >
                  Get to know Mayalu <ArrowDown className="size-4" />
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
                <span>Good conversations begin one person at a time.</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[560px] py-8 sm:py-12">
              <div className="absolute left-2 top-10 size-20 rounded-[28px] bg-[#f4d7c6] rotate-[-12deg] sm:left-4 sm:size-24" />
              <div className="absolute bottom-8 right-1 size-24 rounded-full border-[14px] border-[#f0dfd5] sm:right-0 sm:size-28" />

              <div className="relative rounded-[30px] border border-white/80 bg-white/75 p-3 shadow-[0_28px_90px_rgba(91,65,48,0.14)] backdrop-blur sm:p-5">
                <div className="overflow-hidden rounded-[23px] border border-[#f1e9e3] bg-[#fffdfb]">
                  <div className="flex items-center justify-between border-b border-[#f2ebe6] px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 items-center justify-center rounded-xl bg-[#ec6847] text-white">
                        <Heart className="size-4 fill-current" />
                      </span>
                      <span className="font-extrabold tracking-[-0.04em]">mayalu</span>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-full bg-[#eef6ef] px-2.5 py-1 text-[11px] font-bold text-[#518260]">
                      <span className="size-1.5 rounded-full bg-[#69a879]" />
                      your space
                    </div>
                  </div>

                  <div className="grid gap-4 p-4 sm:grid-cols-[0.92fr_1.08fr] sm:p-5">
                    <div className="relative flex min-h-[270px] flex-col justify-between overflow-hidden rounded-[20px] bg-gradient-to-br from-[#f7d8c7] via-[#f2bd9e] to-[#e9a789] p-5 text-[#593b2d] sm:min-h-[315px]">
                      <div className="absolute -right-10 top-8 size-36 rounded-full border-[20px] border-white/20" />
                      <div className="relative flex items-center justify-between">
                        <span className="rounded-full bg-white/70 px-3 py-1 text-[11px] font-bold">
                          A new connection
                        </span>
                        <Heart className="size-5 fill-white/80 text-white/80" />
                      </div>
                      <div className="relative">
                        <div className="mb-3 flex size-[76px] items-center justify-center rounded-full border-4 border-white/70 bg-[#d69e83] text-2xl font-bold text-white shadow-lg">
                          S
                        </div>
                        <h2 className="text-2xl font-bold">Sana</h2>
                        <p className="mt-1 text-sm text-[#704d3d]">
                          Loves slow mornings & good stories
                        </p>
                        <button
                          type="button"
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-bold text-[#a24f36] shadow-sm transition hover:bg-[#fff7f2]"
                        >
                          <MessageCircle className="size-4" />
                          Say hello
                        </button>
                      </div>
                    </div>

                    <div className="flex min-h-[270px] flex-col rounded-[20px] border border-[#f1e9e3] bg-white p-4 sm:min-h-[315px] sm:p-5">
                      <div className="flex items-center gap-3 border-b border-[#f3ece7] pb-4">
                        <span className="relative flex size-10 items-center justify-center rounded-full bg-[#d8caec] font-bold text-[#634d85]">
                          A
                          <span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-white bg-[#6eaa7a]" />
                        </span>
                        <div>
                          <p className="text-sm font-bold">Aarav</p>
                          <p className="text-xs text-[#8b817a]">Online now</p>
                        </div>
                        <Video className="ml-auto size-5 text-[#9a8d84]" />
                      </div>

                      <div className="flex flex-1 flex-col justify-center gap-3 py-4">
                        <p className="max-w-[88%] self-start rounded-2xl rounded-bl-md bg-[#f5eee9] px-3.5 py-2.5 text-sm leading-5 text-[#5b514a]">
                          Hey! What is one small thing that made you smile today?
                        </p>
                        <p className="max-w-[88%] self-end rounded-2xl rounded-br-md bg-[#ec6847] px-3.5 py-2.5 text-sm leading-5 text-white">
                          Finding a new playlist for my evening walk.
                        </p>
                        <div className="flex gap-1 self-start rounded-full bg-[#f5eee9] px-3 py-2">
                          <span className="size-1.5 animate-bounce rounded-full bg-[#aa9c92]" />
                          <span className="size-1.5 animate-bounce rounded-full bg-[#aa9c92] [animation-delay:120ms]" />
                          <span className="size-1.5 animate-bounce rounded-full bg-[#aa9c92] [animation-delay:240ms]" />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 rounded-full border border-[#eee5de] bg-[#fffdfb] px-3 py-2.5 text-xs text-[#9b9189]">
                        <span className="flex-1">Write a kind hello...</span>
                        <span className="flex size-7 items-center justify-center rounded-full bg-[#ec6847] text-white">
                          <ArrowRight className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-2 border-t border-[#f2ebe6] px-4 py-3 text-xs font-medium text-[#847970]">
                    <LockKeyhole className="size-3.5 text-[#6c9b73]" />
                    Your conversations are yours.
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-1 left-0 flex items-center gap-3 rounded-2xl border border-[#f1e9e3] bg-white px-4 py-3 shadow-[0_12px_35px_rgba(91,65,48,0.12)] sm:-left-5">
                <span className="flex size-10 items-center justify-center rounded-full bg-[#f8e9dc] text-[#d66d4e]">
                  <Heart className="size-5 fill-current" />
                </span>
                <span>
                  <span className="block text-xs font-bold text-[#49413c]">
                    A thoughtful hello
                  </span>
                  <span className="text-[11px] text-[#8c8179]">
                    could be the start of something
                  </span>
                </span>
              </div>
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
                A place to connect
              </p>
              <h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
                Good things grow from a conversation.
              </h2>
              <p className="mt-4 text-lg leading-8 text-[#766d66]">
                Mayalu brings the little ways of getting closer together in one
                welcoming space.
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
                Your kind of connection starts with you.
              </h2>
              <p className="mt-5 max-w-lg leading-7 text-white/65">
                Set up your space, meet people on your terms, and choose how
                you want to keep in touch.
              </p>
              <Link
                to="/signup"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-bold text-[#292521] transition hover:bg-[#f9e9df]"
              >
                Start your story <ArrowRight className="size-4" />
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
                Take it at your pace
              </p>
              <h2 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
                There&apos;s room for a new hello.
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-[#71645b]">
                Make a profile, find a conversation, and let connection happen
                one moment at a time.
              </p>
            </div>
            <Link
              to="/signup"
              className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#ec6847] px-7 py-4 font-bold text-white shadow-[0_10px_22px_rgba(219,103,71,0.2)] transition hover:-translate-y-0.5 hover:bg-[#d95738]"
            >
              Join Mayalu <ArrowRight className="size-5" />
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
          <p>Made for people, and the moments that bring them closer.</p>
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
