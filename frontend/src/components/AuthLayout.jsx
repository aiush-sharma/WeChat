import { Heart, LockKeyhole, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const AuthLayout = ({
  eyebrow,
  title,
  description,
  navPrompt,
  navLink,
  navTo,
  children,
}) => (
  <div className="min-h-screen bg-[#fffaf6] text-[#292521]">
    <header className="border-b border-[#eee5de] bg-[#fffaf6]/95">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Mayalu home">
          <span className="flex size-10 items-center justify-center rounded-[14px] bg-[#ec6847] text-white shadow-[0_6px_16px_rgba(219,103,71,0.2)]">
            <Heart className="size-5 fill-current" />
          </span>
          <span className="text-[22px] font-extrabold tracking-[-0.06em]">
            mayalu
          </span>
        </Link>
        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-[#766d66] sm:inline">{navPrompt}</span>
          <Link
            to={navTo}
            className="rounded-full px-3 py-2 font-bold text-[#d85b3c] transition hover:bg-[#fff0e8]"
          >
            {navLink}
          </Link>
        </div>
      </div>
    </header>

    <main className="mx-auto grid min-h-[calc(100vh-72px)] max-w-7xl items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:py-12">
      <section className="mx-auto w-full max-w-[470px]">
        <div className="mb-7">
          <p className="text-sm font-extrabold uppercase tracking-[0.15em] text-[#dc6849]">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.045em] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 leading-7 text-[#766d66]">{description}</p>
        </div>

        <div className="rounded-[26px] border border-[#eee5de] bg-white p-5 shadow-[0_18px_50px_rgba(91,65,48,0.08)] sm:p-8">
          {children}
        </div>
      </section>

      <aside className="relative hidden min-h-[620px] overflow-hidden rounded-[32px] bg-[#292521] p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
        <div className="pointer-events-none absolute -right-28 -top-32 size-96 rounded-full bg-[#b85c43]/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full bg-[#8c5c6e]/30 blur-3xl" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs font-bold text-white/85">
            <Sparkles className="size-4 text-[#ffad8c]" />
            A little more heart in dating
          </div>
          <h2 className="mt-6 max-w-md font-serif text-4xl leading-tight tracking-[-0.04em] xl:text-5xl">
            Your next favorite hello is out there.
          </h2>
        </div>

        <div className="relative mx-auto my-7 w-full max-w-[340px] overflow-hidden rounded-[26px] border border-white/15 bg-[#d9a88f] shadow-[0_24px_70px_rgba(0,0,0,0.28)]">
          <div className="relative h-[330px] overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85"
              alt="Sample Mayalu dating profile"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/80" />
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-[#514a45]">
              SAMPLE PROFILE
            </span>
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-2xl font-extrabold tracking-[-0.04em]">
                Nisha, 27
              </p>
              <p className="mt-1 text-sm text-white/85">
                Kathmandu · Loves live music
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3 bg-[#fffaf6] p-3">
            <span className="flex size-10 items-center justify-center rounded-full border border-[#eaded5] text-[#897c73]">
              <span className="text-lg leading-none">×</span>
            </span>
            <span className="flex size-11 items-center justify-center rounded-full bg-[#ec6847] text-white shadow-md">
              <Heart className="size-5 fill-current" />
            </span>
            <span className="ml-1 text-xs font-semibold text-[#766d66]">
              Discover at your pace
            </span>
          </div>
        </div>

        <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e9f5ee] text-[#438c65]">
            <LockKeyhole className="size-5" />
          </span>
          <p className="text-sm leading-6 text-white/75">
            Take your time, set your boundaries, and let every connection
            happen on your terms.
          </p>
        </div>
      </aside>
    </main>
  </div>
);

export default AuthLayout;
