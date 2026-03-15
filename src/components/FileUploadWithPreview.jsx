import React, { useState } from 'react';

const FileUploadWithPreview = ({ 
  label, 
  name, 
  existingFiles = [], 
  isProfileImg = false,
  register
}) => {
  const [preview, setPreview] = useState(null);
  const [filesToRemove, setFilesToRemove] = useState([]);
  const registeredInput = register ? register(name) : {};

  const handleRemoveFile = (fileIndex) => {
    setFilesToRemove(prev => {
      if (prev.includes(fileIndex)) {
        return prev.filter(i => i !== fileIndex);
      } else {
        return [...prev, fileIndex];
      }
    });
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      if (isProfileImg) {
        // For profile image, only show single file preview
        const file = files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
          setPreview({
            src: event.target.result,
            name: file.name
          });
        };
        reader.readAsDataURL(file);
      } else {
        // For multiple files, show preview of first one
        const file = files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
          setPreview({
            src: event.target.result,
            name: file.name,
            totalCount: files.length
          });
        };
        reader.readAsDataURL(file);
      }
    }
  };

  return (
    <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <label className="block text-sm font-semibold text-gray-700 mb-3">{label}</label>

      {/* Existing Files - with Delete Checkboxes */}
      {existingFiles && existingFiles.length > 0 && (
        <div className="mb-4">
          <p className="text-sm font-semibold text-gray-600 mb-2">الملفات الحالية:</p>
          <div className={`grid gap-3 ${isProfileImg ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-3'}`}>
            {existingFiles.map((file, index) => (
              <div 
                key={index} 
                className={`relative p-2 border rounded ${
                  filesToRemove.includes(index) 
                    ? 'border-red-400 bg-red-50 opacity-60' 
                    : 'border-gray-300 bg-white'
                }`}
              >
                {typeof file === 'string' ? (
                  <img 
                    src={file} 
                    alt={`${label} ${index + 1}`} 
                    className={`w-full h-24 object-cover rounded ${filesToRemove.includes(index) ? 'line-through' : ''}`}
                  />
                ) : (
                  <div className="w-full h-24 bg-gray-200 rounded flex items-center justify-center">
                    <i className="fa-solid fa-file text-gray-400"></i>
                  </div>
                )}

                {!isProfileImg && (
                  <label className="absolute top-1 right-1 flex items-center gap-1 bg-white px-2 py-1 rounded text-xs cursor-pointer border border-gray-200 hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={filesToRemove.includes(index)}
                      onChange={() => handleRemoveFile(index)}
                      className="w-4 h-4 cursor-pointer"
                    />
                    <span className="text-red-600 font-semibold">حذف</span>
                  </label>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Store removed files indices in hidden input for handler */}
      <input
        type="hidden"
        name={`__removed_${name}`}
        value={JSON.stringify(filesToRemove)}
        style={{ display: 'none' }}
      />

      {/* New File Upload */}
      <div className="mb-3">
        <p className="text-sm font-semibold text-gray-600 mb-2">
          {isProfileImg ? 'استبدال الصورة الشخصية' : `إضافة ملفات جديدة`}
        </p>
        <input
          type="file"
          name={name}
          {...registeredInput}
          onChange={handleFileChange}
          accept="image/*"
          multiple={!isProfileImg}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Preview of New File */}
      {preview && (
        <div className="mt-3 p-2 bg-white border border-green-300 rounded">
          <p className="text-xs text-gray-600 mb-2">معاينة الملف الجديد:</p>
          <img 
            src={preview.src} 
            alt="Preview" 
            className="w-full h-24 object-cover rounded"
          />
          <p className="text-xs text-gray-500 mt-1">{preview.name}</p>
          {preview.totalCount && preview.totalCount > 1 && (
            <p className="text-xs text-blue-600 mt-1">تم اختيار {preview.totalCount} ملفات</p>
          )}
        </div>
      )}


    </div>
  );
};

export default FileUploadWithPreview;
