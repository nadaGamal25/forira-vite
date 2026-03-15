import Pagination from "./Pagination";

const DataTable = ({
  columns,
  data,
  pagination = null,
  noDataMessage = "No data found",
  children,
}) => {
  return (
    <>
      <div className="overflow-x-auto max-w-7xl bg-white rounded shadow-sm">
        {data.length === 0 ? (
          <div className="text-center py-10">
            <h5 className="text-gray-600 text-lg font-medium">{noDataMessage}</h5>
          </div>
        ) : (
          <table className="min-w-full table-auto p-2">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-2 text-white bg-[#bad1ce] text-right font-normal whitespace-nowrap"
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="text-gray-800 font-light ">{children}</tbody>
          </table>
        )}
      </div>

      {pagination && data.length > 0 && (
        <div className="mt-4">
         <Pagination
            totalPages={pagination.totalPages}
            initialPage={pagination.currentPage}
            onPageChange={pagination.onPageChange}
          />
        </div>
      )}
    </>
  );
};

export default DataTable;
