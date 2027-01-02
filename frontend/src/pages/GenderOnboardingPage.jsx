import BrandLogo from "../components/BrandLogo";
import { UserRound } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

const GenderOnboardingPage = () => {
  const { setGender, isSavingGender } = useAuthStore();

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-[#fffaf6] px-4 py-10">
      <section className="w-full max-w-lg rounded-[28px] border border-[#eee5de] bg-white p-8 text-center shadow-[0_18px_50px_rgba(91,65,48,0.08)] sm:p-12">
        <BrandLogo className="mx-auto mb-6 h-16 w-auto" />
        <h1 className="text-3xl font-bold">First, tell us about you</h1>
        <p className="mt-3 text-base-content/65">Are you a boy or a girl?</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            className="btn h-auto min-h-32 flex-col gap-3 rounded-2xl border-[#eee5de] bg-white text-lg hover:border-primary hover:bg-[#fff0e8]"
            disabled={isSavingGender}
            onClick={() => setGender("boy")}
          >
            <UserRound className="size-8 text-primary" />
            I&apos;m a boy
          </button>
          <button
            type="button"
            className="btn h-auto min-h-32 flex-col gap-3 rounded-2xl border-[#eee5de] bg-white text-lg hover:border-primary hover:bg-[#fff0e8]"
            disabled={isSavingGender}
            onClick={() => setGender("girl")}
          >
            <UserRound className="size-8 text-primary" />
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
