const PageHeader = ({ title, subtitle, actions }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-3 gap-3">
      {/* Left side: Title + subtitle */}
      <div className="w-full">
        <h4 className="mb-1 flex items-center gap-2 flex-wrap font-bold text-(--basic-color) font-semibold text-lg">
          {title}
        </h4>
        {subtitle && (
          <p className="text-gray-500 mb-0 text-sm">
            {subtitle}
          </p>
        )}
      </div>

      {/* Right side: injected actions */}
      <div className="flex flex-wrap gap-2 justify-start md:justify-end w-full md:w-auto">
        {actions}
      </div>
    </div>
  );
};

export default PageHeader;