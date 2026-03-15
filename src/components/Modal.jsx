import { useEffect } from "react";

const Modal = ({ isOpen, onClose, title, children, width = "max-w-lg" }) => {
  // close with ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">

      {/* overlay */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      ></div>

      {/* modal */}
      <div
        className={`relative bg-white rounded-xl shadow-lg w-full ${width} mx-4 max-h-[500px] overflow-y-auto`}
      >
        {/* header */}
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h3 className="text-lg font-semibold">{title}</h3>

          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 text-xl"
          >
            ✕
          </button>
        </div>

        {/* body */}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export default Modal;