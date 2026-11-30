// Reads an uploaded image File into a base64 data URL ("data:image/...").
// With no backend, images are stored inline in localStorage as these strings;
// recipeStorage only accepts recipe images in this format. Used by the meal and
// recipe form modals.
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
