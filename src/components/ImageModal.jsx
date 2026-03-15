import { useState, useEffect } from "react";

export default function ImageModal({ images, show, onHide, title = "الصور" }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const imageList = Array.isArray(images) ? images : images ? [images] : [];

  useEffect(() => {
    if (show) setCurrentIndex(0);
  }, [show]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onHide();
    };

    if (show) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [show, onHide]);

  if (!show || imageList.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % imageList.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? imageList.length - 1 : prev - 1
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={onHide}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-3 border-b">
          <h5 className="text-lg font-semibold">{title}</h5>

          <button
            onClick={onHide}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Image area */}
        <div className="relative flex items-center justify-center p-4">
          {/* Left arrow */}
          {imageList.length > 1 && (
            <button
              onClick={handlePrev}
              className="absolute left-2 bg-black/40 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/60"
            >
              <i className="fa-solid fa-chevron-left"></i>
            </button>
          )}

          {/* Image */}
          <img
            src={imageList[currentIndex]}
            alt="preview"
            className="max-h-[420px] w-full object-contain"
          />

          {/* Right arrow */}
          {imageList.length > 1 && (
            <button
              onClick={handleNext}
              className="absolute right-2 bg-black/40 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/60"
            >
              <i className="fa-solid fa-chevron-right"></i>
            </button>
          )}
        </div>

        {/* Counter */}
        <div className="text-center text-sm text-gray-500 pb-4">
          {currentIndex + 1} من {imageList.length}
        </div>
      </div>
    </div>
  );
}