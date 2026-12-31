const previewPhoto =
  "https://pixabay.com/images/download/jackmac34-buddhism-982404_1920.jpg";

const AuthImagePattern = ({ title, subtitle }) => {
  return (
    <div className="hidden lg:flex items-center justify-center bg-base-200 p-12">
      <div className="max-w-md text-center">
        <div className="mb-8 overflow-hidden rounded-2xl bg-primary/10">
          <img
            src={previewPhoto}
            alt=""
            aria-hidden="true"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
        <h2 className="text-2xl font-bold mb-4">{title}</h2>
        <p className="text-base-content/60">{subtitle}</p>
      </div>
    </div>
  );
};

export default AuthImagePattern;
