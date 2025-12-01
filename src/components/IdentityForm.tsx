import React, { useState, useEffect } from 'react'
import { User, Mail, Phone, Linkedin, Github, Globe, MapPin, Save, Lock } from 'lucide-react'
import { Button } from './ui/Button'
import { StorageService } from '../services/storage'
import type { Identity } from '../types/schema'

interface IdentityFormProps {
  onSave?: () => void
  onCancel?: () => void
  isFirstTime?: boolean
  initialData?: Partial<Identity>
}

export const IdentityForm: React.FC<IdentityFormProps> = ({ onSave, onCancel, isFirstTime = false, initialData }) => {
  const [formData, setFormData] = useState<Partial<Identity>>({
    fullName: '',
    email: '',
    phoneNumber: '',
    linkedIn: '',
    github: '',
    portfolio: '',
    location: '',
    bio: ''
  })
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lockOnSave, setLockOnSave] = useState(isFirstTime)

  useEffect(() => {
    const loadIdentity = async () => {
      try {
        // If initialData is provided (from AI extraction), use it
        if (initialData && Object.keys(initialData).length > 0) {
          setFormData(prev => ({ ...prev, ...initialData }))
        } else {
          // Otherwise, load from storage if editing
          const identity = await StorageService.getIdentity()
          if (identity) {
            setFormData(identity)
          }
        }
      } catch (err) {
        console.error('Failed to load identity:', err)
      }
    }
    loadIdentity()
  }, [initialData])

  const handleChange = (field: keyof Identity, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!formData.fullName?.trim() || !formData.email?.trim()) {
      setError('Full Name and Email are required')
      return
    }

    setIsSaving(true)
    try {
      const existingIdentity = await StorageService.getIdentity()
      
      const identity: Identity = {
        id: existingIdentity?.id || crypto.randomUUID(),
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber?.trim() || '',
        linkedIn: formData.linkedIn?.trim() || '',
        github: formData.github?.trim() || '',
        portfolio: formData.portfolio?.trim() || '',
        location: formData.location?.trim() || '',
        bio: formData.bio?.trim() || '',
        isLocked: lockOnSave
      }

      await StorageService.setIdentity(identity)
      
      if (onSave) {
        onSave()
      }
    } catch (err: any) {
      console.error('Failed to save identity:', err)
      setError(err.message || 'Failed to save identity')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {isFirstTime && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <h3 className="text-sm font-semibold text-blue-800 mb-1">Review AI-Extracted Data</h3>
          <p className="text-xs text-blue-600">
            We've pre-filled these fields from your CV using AI. Please verify and update any incorrect information.
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {/* Full Name */}
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <User size={14} />
            Full Name *
          </label>
          <input
            type="text"
            value={formData.fullName || ''}
            onChange={(e) => handleChange('fullName', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="e.g., John Doe"
            required
          />
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Mail size={14} />
            Email Address *
          </label>
          <input
            type="email"
            value={formData.email || ''}
            onChange={(e) => handleChange('email', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="e.g., john@example.com"
            required
          />
        </div>

        {/* Phone */}
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Phone size={14} />
            Phone Number
          </label>
          <input
            type="tel"
            value={formData.phoneNumber || ''}
            onChange={(e) => handleChange('phoneNumber', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="e.g., +1 234 567 8900"
          />
        </div>

        {/* LinkedIn */}
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Linkedin size={14} />
            LinkedIn URL
          </label>
          <input
            type="url"
            value={formData.linkedIn || ''}
            onChange={(e) => handleChange('linkedIn', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="e.g., linkedin.com/in/johndoe"
          />
        </div>

        {/* GitHub */}
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Github size={14} />
            GitHub URL
          </label>
          <input
            type="url"
            value={formData.github || ''}
            onChange={(e) => handleChange('github', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="e.g., github.com/johndoe"
          />
        </div>

        {/* Portfolio */}
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <Globe size={14} />
            Portfolio URL
          </label>
          <input
            type="url"
            value={formData.portfolio || ''}
            onChange={(e) => handleChange('portfolio', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="e.g., johndoe.com"
          />
        </div>

        {/* Location */}
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <MapPin size={14} />
            Location
          </label>
          <input
            type="text"
            value={formData.location || ''}
            onChange={(e) => handleChange('location', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="e.g., San Francisco, CA"
          />
        </div>

        {/* Bio */}
        <div className="space-y-1">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <User size={14} />
            Bio
          </label>
          <textarea
            value={formData.bio || ''}
            onChange={(e) => handleChange('bio', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            rows={3}
            placeholder="Brief professional summary..."
          />
        </div>

        {/* Lock on Save Checkbox */}
        {isFirstTime && (
          <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <input
              type="checkbox"
              id="lockOnSave"
              checked={lockOnSave}
              onChange={(e) => setLockOnSave(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <label htmlFor="lockOnSave" className="flex items-center gap-2 text-xs text-amber-800 cursor-pointer">
              <Lock size={14} />
              Lock identity after saving (recommended)
            </label>
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={isSaving} className="flex-1">
          <Save size={14} />
          {isSaving ? 'Saving...' : 'Save Identity'}
        </Button>
      </div>
    </form>
  )
}
