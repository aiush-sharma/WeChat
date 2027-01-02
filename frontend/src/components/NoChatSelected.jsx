import { Heart } from "lucide-react";

const NoChatSelected = () => {
  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center bg-[#fffdfb] p-8 sm:p-16">
      <div className="max-w-md space-y-6 text-center">
        <div className="mb-4 flex justify-center">
          <div className="relative">
            <div
              className="flex size-16 items-center justify-center rounded-[22px] bg-[#fff0e8] text-[#ec6847]"
            >
              <Heart className="size-8 fill-current" />
            </div>
          </div>
        </div>

        <h2 className="font-serif text-3xl tracking-[-0.04em] text-[#292521]">
          Your next hello is waiting.
        </h2>
        <p className="leading-7 text-[#766d66]">
          Choose someone to start a conversation. Good connections begin with
          one thoughtful message.
        </p>
      </div>
    </div>
  );
};

export default NoChatSelected;
