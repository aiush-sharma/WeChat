import { Heart, UserRound } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const GenderOnboardingPage = () => {
  const { setGender, isSavingGender } = useAuthStore();

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-base-200 px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl bg-base-100 p-8 text-center shadow-xl sm:p-12">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-rose-500/10">
          <Heart className="size-8 fill-current text-rose-500" />
        </div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-rose-500">
          Mayalu
        </p>
        <h1 className="text-3xl font-bold">First, tell us about you</h1>
        <p className="mt-3 text-base-content/65">Are you a boy or a girl?</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            className="btn h-auto min-h-32 flex-col gap-3 rounded-2xl border-base-300 bg-base-100 text-lg hover:border-rose-400 hover:bg-rose-500/5"
            disabled={isSavingGender}
            onClick={() => setGender("boy")}
          >
            <UserRound className="size-8 text-rose-500" />
            I&apos;m a boy
          </button>
          <button
            type="button"
            className="btn h-auto min-h-32 flex-col gap-3 rounded-2xl border-base-300 bg-base-100 text-lg hover:border-rose-400 hover:bg-rose-500/5"
            disabled={isSavingGender}
            onClick={() => setGender("girl")}
          >
            <UserRound className="size-8 text-rose-500" />
            I&apos;m a girl
          </button>
        </div>
        {isSavingGender && (
          <p className="mt-5 text-sm text-base-content/60" role="status">
            Saving your choice…
          </p>
        )}
      </section>
    </main>
  );
};

export default GenderOnboardingPage;
