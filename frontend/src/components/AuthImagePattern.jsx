const previewPhoto =
  "https://images.unsplash.com/photo-1550642249-6e5605421172?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";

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
