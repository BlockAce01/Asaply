import React, { useState } from "react"
import { Upload, AlertCircle, CheckCircle, Loader2 } from "lucide-react"
import { parsePdf } from "../services/pdf-parser"
import { fileToBase64, validatePdfFile } from "../services/binary-utils"
import { StorageService } from "../services/storage"
import type { Persona } from "../types/schema"

interface DropZoneProps {
  onUploadComplete?: () => void
  onAddPersona?: (persona: Persona) => void
  onIdentityNeeded?: () => void
  skipIdentityCheck?: boolean
}

const MAX_BASE64_BYTES = 4.5 * 1024 * 1024 // keep base64 under ~4.5MB to dodge chrome.storage per-item quota

export const DropZone: React.FC<DropZoneProps> = ({ onUploadComplete, onAddPersona, onIdentityNeeded, skipIdentityCheck = false }) => {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const processFile = async (file: File) => {
    setIsProcessing(true)
    setError(null)
    setStatus("Validating file...")

    try {
      // Check if Identity exists first (unless skipped for first-time setup)
      if (!skipIdentityCheck) {
        const identity = await StorageService.getIdentity()
        if (!identity) {
          setError("Please set up your Identity first in Settings")
          setIsProcessing(false)
          if (onIdentityNeeded) {
            onIdentityNeeded()
          }
          return
        }
      }

      validatePdfFile(file)

      setStatus("Parsing PDF...")
      const parsed = await parsePdf(file)

      setStatus("Encoding file...")
      const base64 = await fileToBase64(file)

      if (base64.length > MAX_BASE64_BYTES) {
        throw new Error("PDF too large for chrome.storage. Try a smaller file (<=4MB) or split the content.")
      }

      setStatus("Saving to storage...")
      const roleName = file.name.replace(".pdf", "").replace(/_/g, " ")
      
      const newPersona: Persona = {
        id: crypto.randomUUID(),
        role: roleName,
        cvPdfBase64: base64,
        cvTextContent: parsed.text,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isActive: false
      }

      // Save to storage for persistence only if not in first-time setup
      if (!skipIdentityCheck) {
        await StorageService.addPersona(newPersona)
      }
      
      // Update UI immediately via callback
      if (onAddPersona) {
        onAddPersona(newPersona)
      }
      
      setStatus("Upload complete!")
      if (onUploadComplete) onUploadComplete()
      
      // Reset after delay
      setTimeout(() => {
        setStatus(null)
        setIsProcessing(false)
      }, 2000)

    } catch (err: any) {
      console.error(err)
      setError(err.message || "Failed to process file")
      setIsProcessing(false)
      setStatus(null)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      await processFile(files[0])
    }
  }

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      await processFile(files[0])
    }
  }

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
        isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept="application/pdf"
        className="hidden"
        id="file-upload"
        onChange={handleFileInput}
        disabled={isProcessing}
      />
      
      <div className="flex flex-col items-center justify-center gap-2">
        {isProcessing ? (
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        ) : error ? (
          <AlertCircle className="w-10 h-10 text-red-500" />
        ) : status === "Upload complete!" ? (
          <CheckCircle className="w-10 h-10 text-green-500" />
        ) : (
          <Upload className="w-10 h-10 text-gray-400" />
        )}

        <div className="text-sm text-gray-600">
          {status ? (
            <p className="font-medium text-blue-600">{status}</p>
          ) : error ? (
            <p className="font-medium text-red-600">{error}</p>
          ) : (
            <>
              <p className="font-medium">Drag & drop your CV (PDF)</p>
              <p className="text-xs text-gray-500 mt-1">or</p>
              <label
                htmlFor="file-upload"
                className="mt-2 inline-block px-4 py-2 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 cursor-pointer"
              >
                Browse Files
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
