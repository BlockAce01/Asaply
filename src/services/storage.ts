/// <reference types="chrome" />
import { Storage } from "@plasmohq/storage"
import type { StorageSchema, Persona, Identity, Settings } from "../types/schema"

const storage = new Storage({
  area: "local"
})

export const StorageService = {
  async get<K extends keyof StorageSchema>(key: K): Promise<StorageSchema[K] | undefined> {
    return storage.get(key as string)
  },

  async set<K extends keyof StorageSchema>(key: K, value: StorageSchema[K]): Promise<void> {
    try {
      await storage.set(key as string, value)
    } catch (error: any) {
      console.error("Storage set error:", error)
      // Check if it's a quota error
      if (error?.message?.includes("quota") || error?.toString().includes("quota")) {
        throw new Error("Storage quota exceeded. Please delete some files.")
      }
      throw error
    }
  },

  async getPersonas(): Promise<Persona[]> {
    return (await this.get("personas")) || []
  },

  async addPersona(persona: Persona): Promise<void> {
    const personas = await this.getPersonas()
    personas.push(persona)
    await this.set("personas", personas)
    
    // If this is the first persona, set it as active
    const activePersonaId = await this.get("activePersonaId")
    if (!activePersonaId) {
      await this.setActivePersona(persona.id)
    }
  },

  async updatePersona(updatedPersona: Persona): Promise<void> {
    const personas = await this.getPersonas()
    const index = personas.findIndex((p) => p.id === updatedPersona.id)
    if (index !== -1) {
      personas[index] = { ...updatedPersona, updatedAt: Date.now() }
      await this.set("personas", personas)
    }
  },

  async deletePersona(id: string): Promise<void> {
    const personas = await this.getPersonas()
    const activePersonaId = await this.get("activePersonaId")
    
    // Prevent deletion of last persona
    if (personas.length <= 1) {
      throw new Error("Cannot delete the last remaining persona")
    }
    
    const newPersonas = personas.filter((p) => p.id !== id)
    await this.set("personas", newPersonas)
    
    // If deleted persona was active, set first remaining persona as active
    if (activePersonaId === id && newPersonas.length > 0) {
      await this.setActivePersona(newPersonas[0].id)
    }
  },

  async getIdentity(): Promise<Identity | undefined> {
    return this.get("identity")
  },

  async setIdentity(identity: Identity): Promise<void> {
    await this.set("identity", identity)
  },

  async isIdentityLocked(): Promise<boolean> {
    const identity = await this.getIdentity()
    return identity?.isLocked ?? false
  },

  async lockIdentity(): Promise<void> {
    const identity = await this.getIdentity()
    if (identity) {
      await this.setIdentity({ ...identity, isLocked: true })
    }
  },

  async unlockIdentity(): Promise<void> {
    const identity = await this.getIdentity()
    if (identity) {
      await this.setIdentity({ ...identity, isLocked: false })
    }
  },

  async updateIdentity(updates: Partial<Identity>): Promise<void> {
    const isLocked = await this.isIdentityLocked()
    if (isLocked) {
      throw new Error("Identity is locked. Unlock it first to make changes.")
    }
    
    const identity = await this.getIdentity()
    if (identity) {
      await this.setIdentity({ ...identity, ...updates })
    }
  },

  async getActivePersonaId(): Promise<string | undefined> {
    return this.get("activePersonaId")
  },

  async setActivePersona(id: string): Promise<void> {
    const personas = await this.getPersonas()
    const persona = personas.find(p => p.id === id)
    if (!persona) {
      throw new Error("Persona not found")
    }
    await this.set("activePersonaId", id)
  },

  async getActivePersona(): Promise<Persona | undefined> {
    const activePersonaId = await this.getActivePersonaId()
    if (!activePersonaId) return undefined
    
    const personas = await this.getPersonas()
    return personas.find(p => p.id === activePersonaId)
  },

  async personaExistsByRole(role: string): Promise<boolean> {
    const personas = await this.getPersonas()
    return personas.some(p => p.role.toLowerCase() === role.toLowerCase())
  },

  async getSettings(): Promise<Settings | undefined> {
    return this.get("settings")
  },

  async updateSettings(settings: Partial<Settings>): Promise<void> {
    const current = (await this.get("settings")) || { theme: "system" }
    await this.set("settings", { ...current, ...settings })
  },

  // API Key convenience helpers
  async getApiKey(): Promise<string | undefined> {
    const settings = await this.getSettings()
    return settings?.apiKey
  },

  async setApiKey(key: string | undefined): Promise<void> {
    // Save in settings object
    await this.updateSettings({ apiKey: key })
  },

  async clearApiKey(): Promise<void> {
    await this.updateSettings({ apiKey: undefined })
  },

  async getStorageUsage(): Promise<{ usedBytes: number; quotaBytes: number }> {
    if (chrome && chrome.storage && chrome.storage.local) {
      const usedBytes = await chrome.storage.local.getBytesInUse(null)
      // QUOTA_BYTES is 5MB by default. With unlimitedStorage, this might not be relevant as a hard limit,
      // but good for reference.
      const quotaBytes = chrome.storage.local.QUOTA_BYTES || 5242880
      return { usedBytes, quotaBytes }
    }
    return { usedBytes: 0, quotaBytes: 0 }
  }
}
