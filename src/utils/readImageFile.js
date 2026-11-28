export function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('The selected image could not be read.'));
      }
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error('The selected image could not be read.'));
    };
    reader.readAsDataURL(file);
  });
}
