/**
 * Converts a File object to a Base64 string.
 * @param file The file to convert.
 * @returns A promise that resolves with the Base64 string.
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}

/**
 * Converts a Base64 string back to a File object.
 * @param base64 The Base64 string.
 * @param filename The name of the file.
 * @param mimeType The MIME type of the file.
 * @returns The File object.
 */
export const base64ToFile = (
  base64: string,
  filename: string,
  mimeType: string
): File => {
  const arr = base64.split(",")
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return new File([u8arr], filename, { type: mimeType })
}

/**
 * Validates if a file is a PDF and within size limits (optional check here, but good for utility).
 * @param file The file to check.
 * @param maxSizeMB Maximum size in MB.
 * @returns True if valid, throws error otherwise.
 */
export const validatePdfFile = (file: File, maxSizeMB: number = 5): boolean => {
  if (file.type !== "application/pdf") {
    throw new Error("Invalid file type. Only PDF files are allowed.")
  }

  const maxSizeBytes = maxSizeMB * 1024 * 1024
  if (file.size > maxSizeBytes) {
    throw new Error(`File size exceeds the limit of ${maxSizeMB}MB.`)
  }

  return true
}
