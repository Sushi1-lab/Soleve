export default function Logo({
  variant = "full",
  white = false,
  className = "",
}) {
  const logoStyle = white
    ? "invert mix-blend-screen"
    : "mix-blend-multiply";

  return (
    <div className={`flex items-center gap-3 ${className}`}>

      {/* SOLEVE Icon */}
      {(variant === "full" || variant === "icon") && (
        <img
          src="/logo/soleve-icon-logo.png"
          alt={variant === "icon" ? "SOLEVE" : ""}
          className={`w-9 h-9 object-contain mix-blend-multiply ${logoStyle}`}
        />
      )}

      {/* SOLEVE Wordmark */}
      {(variant === "full" || variant === "text") && (
        <img
          src="/logo/soleve-text-logo.png"
          alt="SOLEVE"
          className={`w-28 md:w-36 h-8 object-contain mix-blend-multiply ${logoStyle}`}
        />
      )}

    </div>
  );
}