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
  },

  async updatePersona(updatedPersona: Persona): Promise<void> {
    const personas = await this.getPersonas()
    const index = personas.findIndex((p) => p.id === updatedPersona.id)
    if (index !== -1) {
      personas[index] = updatedPersona
      await this.set("personas", personas)
    }
  },

  async deletePersona(id: string): Promise<void> {
    const personas = await this.getPersonas()
    const newPersonas = personas.filter((p) => p.id !== id)
    await this.set("personas", newPersonas)
  },

  async getIdentity(): Promise<Identity | undefined> {
    return this.get("identity")
  },

  async setIdentity(identity: Identity): Promise<void> {
    await this.set("identity", identity)
  },

  async getSettings(): Promise<Settings | undefined> {
    return this.get("settings")
  },

  async updateSettings(settings: Partial<Settings>): Promise<void> {
    const current = (await this.get("settings")) || { theme: "system" }
    await this.set("settings", { ...current, ...settings })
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
