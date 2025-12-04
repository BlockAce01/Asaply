export interface Identity {
  id: string
  fullName: string
  email: string
  phoneNumber?: string
  linkedIn?: string
  github?: string
  portfolio?: string
  location?: string
  bio?: string
  isLocked: boolean
}

export interface Persona {
  id: string
  role: string
  description?: string
  cvPdfBase64?: string
  cvTextContent?: string
  createdAt: number
  updatedAt: number
  isActive?: boolean // Added for UI compatibility
}

export interface Settings {
  theme: "light" | "dark" | "system"
  apiKey?: string
  storageUsage?: {
    usedBytes: number
    quotaBytes: number
  }
}

export interface StorageSchema {
  identity: Identity
  personas: Persona[]
  settings: Settings
  activePersonaId: string
}
