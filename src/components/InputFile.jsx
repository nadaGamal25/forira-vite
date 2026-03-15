// components/InputFile.jsx
import { forwardRef } from "react";

const InputFile = forwardRef(function InputFile(
  { label, name, multiple = false, accept = "*", icon, error, ...rest },
  ref
) {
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
          type="file"
          name={name}
          multiple={multiple}
          accept={accept}
          {...rest}
          className={`w-full border rounded-lg py-2 px-10 focus:outline-none focus:ring-2 focus:ring-(--basic-color) ${
            error ? "border-red-500" : "border-(--basic-color)"
          }`}
        />
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
});

export default InputFile;