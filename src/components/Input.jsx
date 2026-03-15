import { forwardRef, useState } from "react";

const Input = forwardRef(function Input(
  { label, type = "text", name, placeholder, icon, error, ...rest },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);

  const inputType =
    type === "password" ? (showPassword ? "text" : "password") : type;

  return (
    <div className="w-full mb-4">
      {label && (
        <label className="block mb-2 text-sm font-medium text-(--basic-color)">{label}</label>
      )}

      <div className="relative flex items-center">
        {icon && (
          <span className="absolute right-3 text-gray-500">{icon}</span>
        )}

        <input
          ref={ref}
          type={inputType}
          name={name}
          placeholder={placeholder}
          {...rest}
          className={`w-full border rounded-lg py-2 px-10 focus:outline-none focus:ring-2 focus:ring-(--basic-color) ${
            error ? "border-red-500" : "border-(--basic-color)"
          }`}
        />

        {type === "password" && (
          <span
            onClick={() => setShowPassword(!showPassword)}
            className="absolute left-3 cursor-pointer text-gray-500"
          >
            {showPassword ? (
              <i className="fa-solid fa-eye"></i>
            ) : (
              <i className="fa-solid fa-eye-slash"></i>
            )}
          </span>
        )}
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
});

export default Input;