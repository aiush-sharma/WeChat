const BrandLogo = ({
  variant = "full",
  alt = "MAYALU — Your heart knows the way",
  className = "",
}) => (
  <img
    src={variant === "mark" ? "/mayalu-mark.png" : "/mayalu-brand.png"}
    alt={alt}
    className={`block object-contain ${className}`}
    draggable="false"
  />
);

export default BrandLogo;
