/** Thu nhỏ giữ nguyên tỉ lệ, đủ đọc chữ và dưới giới hạn 1 MiB của Firestore. */
export async function compressDocument(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  let quality = 0.8;
  let result = canvas.toDataURL('image/jpeg', quality);
  while (result.length > 700_000 && quality > 0.3) {
    quality -= 0.1;
    result = canvas.toDataURL('image/jpeg', quality);
  }
  if (result.length > 900_000) throw new Error('imageTooLarge');
  return result;
}
