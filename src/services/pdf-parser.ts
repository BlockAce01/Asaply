import * as pdfjsLib from "pdfjs-dist"

// Configure worker
// In a real Plasmo extension, we might need to copy the worker file to assets
// or use a specific import. For now, we try to resolve it relative to the module
// or use a CDN as a fallback if this fails in the specific build environment.
// However, for stability in this dev environment, let's try the standard Vite/ESM way.
// If this fails at runtime, we might need to adjust the workerSrc.

// Note: pdfjs-dist v3+ requires setting up the worker.
// We will use the one from the package.
// @ts-ignore
import workerSrc from "pdfjs-dist/build/pdf.worker.min.js?url"

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc

export interface ParsedPdf {
  text: string
  pageCount: number
  info: any
}

/**
 * Extracts text from a PDF file.
 * @param file The PDF file to parse.
 * @returns A promise that resolves with the parsed text and metadata.
 */
export const parsePdf = async (file: File): Promise<ParsedPdf> => {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
    const pdf = await loadingTask.promise

    let fullText = ""
    const pageCount = pdf.numPages

    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ")
      
      fullText += pageText + "\n"
    }

    return {
      text: fullText.trim(),
      pageCount,
      info: await pdf.getMetadata()
    }
  } catch (error) {
    console.error("Error parsing PDF:", error)
    throw new Error("Failed to parse PDF file.")
  }
}
