const previewPhoto =
  "https://media.gettyimages.com/id/472697440/photo/young-nepali-girl-in-traditional-dress-bhaktapur.jpg?s=612x612&w=gi&k=20&c=MDWxXtiEpqKxam31lFa4oN57EwE7-pU6HCFxx_0wh7Q=";
const previewPhotos = Array.from({ length: 9 }, (_, index) => ({
  id: index,
  src: previewPhoto,
}));

const AuthImagePattern = ({ title, subtitle }) => {
  return (
    <div className="hidden lg:flex items-center justify-center bg-base-200 p-12">
      <div className="max-w-md text-center">
        <div className="grid aspect-square grid-cols-3 grid-rows-3 gap-3 mb-8">
          <div className="col-span-2 row-span-3 overflow-hidden rounded-2xl bg-primary/10">
            <img
              src={previewPhoto}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover"
            />
          </div>
          {[...Array(3)].map((_, index) => (
            <div
              key={index}
              className={`rounded-2xl bg-primary/10 ${
                index === 1 ? "animate-pulse" : ""
              }`}
            />
          ))}
        </div>
        <h2 className="text-2xl font-bold mb-4">{title}</h2>
        <p className="text-base-content/60">{subtitle}</p>
      </div>
    </div>
  );
};

export default AuthImagePattern;
