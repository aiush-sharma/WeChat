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
        <div className="grid grid-cols-3 gap-3 mb-8">
          {previewPhotos.map(({ id, src }) => (
            <div
              key={id}
              className="aspect-square overflow-hidden rounded-2xl bg-primary/10"
            >
              <img
                src={src}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.src = "/avatar.png";
                }}
              />
            </div>
          ))}
        </div>
        <h2 className="text-2xl font-bold mb-4">{title}</h2>
        <p className="text-base-content/60">{subtitle}</p>
      </div>
    </div>
  );
};

export default AuthImagePattern;
