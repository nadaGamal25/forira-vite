/**
 * Handles file uploads - Combines old files (not deleted) + new files
 * Sends all in the same field name - backend will replace entire field
 * No backend changes needed - just replaces old files with new array
 */
export const handleFileUploads = async (formData, driver) => {
  const fileFields = [
    { name: 'profileImg', isArray: false },
    { name: 'idCardImg', isArray: true },
    { name: 'licenseImg', isArray: true },
    { name: 'vehiclesImgs', isArray: true },
    { name: 'licenseVehicleImgs', isArray: true },
  ];

  for (const { name, isArray } of fileFields) {
    const input = document.querySelector(`input[name="${name}"]`);
    const removedInput = document.querySelector(`input[name="__removed_${name}"]`);
    
    let filesToRemove = [];
    if (removedInput?.value) {
      try {
        filesToRemove = JSON.parse(removedInput.value);
      } catch (e) {
        console.warn(' Could not parse removed files for', name, e);
      }
    }

    console.log(' Processing', name, 'isArray:', isArray, 'filesToRemove:', filesToRemove);

    if (isArray) {
      // ARRAY FIELDS (idCardImg, licenseImg, vehiclesImgs, licenseVehicleImgs)
      // Step 1: Add old files that are NOT marked for removal
      if (driver && driver[name]) {
        const oldFiles = Array.isArray(driver[name]) ? driver[name] : [driver[name]];
        
        for (let i = 0; i < oldFiles.length; i++) {
          if (!filesToRemove.includes(i)) {
            const fileUrl = oldFiles[i];
            try {
              // Fetch URL and convert to File object
              const response = await fetch(fileUrl);
              const blob = await response.blob();
              
              // Generate clean filename - use field name + index + extension
              const ext = blob.type.split('/').pop() || 'bin';
              const cleanFilename = `${name}_${i}.${ext}`;
              const file = new File([blob], cleanFilename, { type: blob.type });
              
              formData.append(name, file);
              console.log(' Added old file:', name, cleanFilename);
            } catch (error) {
              console.warn(' Could not fetch old file:', fileUrl, error);
            }
          } else {
            console.log(' Skipped deleted file:', name, 'index:', i);
          }
        }
      }

      // Step 2: Add new files if user selected any
      if (input?.files && input.files.length > 0) {
        Array.from(input.files).forEach((file) => {
          formData.append(name, file);
          console.log(' Added new file:', name, file.name);
        });
      }
    } else {
      // SINGLE FILE FIELD (profileImg)
      // User selected new file - use only the new one
      if (input?.files && input.files.length > 0) {
        const file = input.files[0];
        formData.append(name, file);
        console.log(' Added new profileImg:', file.name);
      } 
      // No new file selected - use old file if exists
      else if (driver && driver[name]) {
        const fileUrl = driver[name];
        try {
          // Fetch URL and convert to File object
          const response = await fetch(fileUrl);
          const blob = await response.blob();
          
          // Generate clean filename
          const ext = blob.type.split('/').pop() || 'bin';
          const cleanFilename = `profileImg.${ext}`;
          const file = new File([blob], cleanFilename, { type: blob.type });
          
          formData.append(name, file);
          console.log(' Added old profileImg:', cleanFilename);
        } catch (error) {
          console.warn(' Could not fetch old profileImg:', fileUrl, error);
        }
      }
    }
  }

  return formData;
};
