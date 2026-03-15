import React, { useState, useMemo } from "react";

const Pagination = ({ totalPages = 10, initialPage = 1, onPageChange }) => {
  const [currentPage, setCurrentPage] = useState(initialPage);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    onPageChange?.(page);
  };

  const pageNumbers = useMemo(() => {
    if (totalPages <= 8)
      return Array.from({ length: totalPages }, (_, i) => i + 1);

    const start = [1, 2];
    const end = [totalPages - 1, totalPages];
    const middle = [currentPage - 1, currentPage, currentPage + 1].filter(
      (n) => n > 2 && n < totalPages - 1
    );

    const hasLeftDots = currentPage > 4;
    const hasRightDots = currentPage < totalPages - 3;

    return [
      ...start,
      hasLeftDots ? "..." : null,
      ...middle,
      hasRightDots ? "..." : null,
      ...end,
    ].filter(Boolean);
  }, [currentPage, totalPages]);

  return (
    <div className="bg-white p-3 rounded-xl shadow-sm">
      <div className="flex items-center justify-between gap-2 w-full">

        {/* PREVIOUS */}
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-md text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <i className="bi-chevron-left"></i>
          <span className="hidden sm:inline">السابق</span>
        </button>

        {/* PAGE NUMBERS */}
        <ul className="flex flex-wrap items-center justify-center gap-1 mx-auto">
          {pageNumbers.map((page, index) =>
            page === "..." ? (
              <li key={`dots-${index}`}>
                <span className="px-3 py-1 text-gray-500">...</span>
              </li>
            ) : (
              <li key={page}>
                <button
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1.5 rounded-md text-sm transition
                    ${
                      currentPage === page
                        ? "bg-blue-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  {page}
                </button>
              </li>
            )
          )}
        </ul>

        {/* NEXT */}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center gap-1 px-3 py-1.5 border rounded-md text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="hidden sm:inline">التالى</span>
          <i className="bi-chevron-right"></i>
        </button>

      </div>
    </div>
  );
};

export default Pagination;