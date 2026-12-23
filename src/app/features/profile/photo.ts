/** Cắt vuông, thu nhỏ còn 320px để lưu thẳng trong Firestore (không cần Cloud Storage). */
export async function resizePhoto(file: File, size = 320): Promise<string> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  // Ảnh PNG trong suốt chuyển sang JPEG sẽ bị nền đen nếu không tô trước.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, size, size);
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size,
  );
  image.close();
  return canvas.toDataURL('image/jpeg', 0.8);
}
