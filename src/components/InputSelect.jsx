import { forwardRef } from "react";

const InputSelect = forwardRef(function InputSelect(
  { label, name, options = [], placeholder, icon, error, ...rest },
  ref
) {
  return (
    <div className="w-full mb-4">
      {label && (
        <label className="block mb-2 text-sm font-medium text-(--basic-color)">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {icon && (
          <span className="absolute right-3 text-gray-500">{icon}</span>
        )}

        <select
          ref={ref}
          name={name}
          defaultValue=""
          {...rest}
          className={`w-full border rounded-lg py-2 px-10 focus:outline-none focus:ring-2 focus:ring-(--basic-color) appearance-none ${
            error ? "border-red-500" : "border-(--basic-color)"
          }`}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}

          {options.map((option, index) => (
            <option key={index} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* dropdown icon */}
        <span className="absolute left-3 text-gray-500 pointer-events-none">
          <i className="fa-solid fa-chevron-down"></i>
        </span>
      </div>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
});

export default InputSelect;