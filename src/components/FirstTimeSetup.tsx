import React, { useState } from 'react'
import { Upload, User, CheckCircle, ArrowRight } from 'lucide-react'
import { DropZone } from './DropZone'
import { IdentityForm } from './IdentityForm'
import type { Persona, Identity } from '../types/schema'
import { StorageService } from '../services/storage'

interface FirstTimeSetupProps {
  onComplete: () => void
  onAddPersona: (persona: Persona) => void
}

enum SetupStep {
  UPLOAD_CV = 1,
  REVIEW_IDENTITY = 2,
  COMPLETE = 3
}

export const FirstTimeSetup: React.FC<FirstTimeSetupProps> = ({ onComplete, onAddPersona }) => {
  const [currentStep, setCurrentStep] = useState<SetupStep>(SetupStep.UPLOAD_CV)
  const [uploadedPersona, setUploadedPersona] = useState<Persona | null>(null)
  const [extractedIdentity, setExtractedIdentity] = useState<Partial<Identity> | null>(null)
  const [isExtracting, setIsExtracting] = useState(false)

  const handleCvUpload = async (persona: Persona) => {
    setUploadedPersona(persona)
    setIsExtracting(true)

    try {
      // TODO: In Story 2.1, this will call Gemini API to extract identity data
      // For now, we'll simulate extraction with basic parsing
      const extractedData = await extractIdentityFromCV(persona.cvTextContent || '')
      
      setExtractedIdentity(extractedData)
      setCurrentStep(SetupStep.REVIEW_IDENTITY)
    } catch (error) {
      console.error('Failed to extract identity:', error)
      // Still proceed to manual entry
      setExtractedIdentity({})
      setCurrentStep(SetupStep.REVIEW_IDENTITY)
    } finally {
      setIsExtracting(false)
    }
  }

  const handleIdentitySaved = async () => {
    // Save the persona to storage now that identity is set
    if (uploadedPersona) {
      try {
        await StorageService.addPersona(uploadedPersona)
        // Notify parent to update persona list
        onAddPersona(uploadedPersona)
      } catch (error) {
        console.error('Failed to save persona:', error)
      }
    }
    
    setCurrentStep(SetupStep.COMPLETE)
    // Brief delay before completing
    setTimeout(() => {
      onComplete()
    }, 1500)
  }

  return (
    <div className="h-full bg-gradient-to-br from-blue-50 to-slate-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-2">
            {/* Step 1 */}
            <div className={`flex items-center gap-2 ${currentStep >= SetupStep.UPLOAD_CV ? 'text-blue-600' : 'text-slate-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                currentStep > SetupStep.UPLOAD_CV ? 'bg-blue-600 text-white' : 
                currentStep === SetupStep.UPLOAD_CV ? 'bg-blue-100 text-blue-600' : 
                'bg-slate-200 text-slate-400'
              }`}>
                {currentStep > SetupStep.UPLOAD_CV ? <CheckCircle size={18} /> : '1'}
              </div>
              <span className="text-xs font-medium hidden sm:inline">Upload CV</span>
            </div>

            <ArrowRight size={16} className="text-slate-300 mx-2" />

            {/* Step 2 */}
            <div className={`flex items-center gap-2 ${currentStep >= SetupStep.REVIEW_IDENTITY ? 'text-blue-600' : 'text-slate-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                currentStep > SetupStep.REVIEW_IDENTITY ? 'bg-blue-600 text-white' : 
                currentStep === SetupStep.REVIEW_IDENTITY ? 'bg-blue-100 text-blue-600' : 
                'bg-slate-200 text-slate-400'
              }`}>
                {currentStep > SetupStep.REVIEW_IDENTITY ? <CheckCircle size={18} /> : '2'}
              </div>
              <span className="text-xs font-medium hidden sm:inline">Review Details</span>
            </div>

            <ArrowRight size={16} className="text-slate-300 mx-2" />

            {/* Step 3 */}
            <div className={`flex items-center gap-2 ${currentStep >= SetupStep.COMPLETE ? 'text-blue-600' : 'text-slate-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                currentStep === SetupStep.COMPLETE ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-400'
              }`}>
                {currentStep === SetupStep.COMPLETE ? <CheckCircle size={18} /> : '3'}
              </div>
              <span className="text-xs font-medium hidden sm:inline">Complete</span>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
          {currentStep === SetupStep.UPLOAD_CV && (
            <div>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                  <Upload className="w-8 h-8 text-blue-600" />
                </div>
                <h1 className="text-2xl font-bold text-slate-800 mb-2">Welcome to Asaply!</h1>
                <p className="text-sm text-slate-600">
                  Let's get started by uploading your CV. We'll use AI to extract your details and create your first persona.
                </p>
              </div>

              {isExtracting ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                  <p className="text-sm text-slate-600">Analyzing your CV with AI...</p>
                </div>
              ) : (
                <DropZone
                  onAddPersona={handleCvUpload}
                  onUploadComplete={() => {}}
                  onIdentityNeeded={() => {}}
                  skipIdentityCheck={true}
                />
              )}

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-800">
                  <strong>Privacy First:</strong> Your CV stays on your device. We only use AI to help structure your data locally.
                </p>
              </div>
            </div>
          )}

          {currentStep === SetupStep.REVIEW_IDENTITY && (
            <div>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                  <User className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Review Your Identity</h2>
                <p className="text-sm text-slate-600">
                  We've extracted some details from your CV. Please review and customize them before proceeding.
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <p className="text-xs text-amber-800">
                  <strong>Important:</strong> AI can make mistakes. Please verify all information is correct before saving.
                </p>
              </div>

              <IdentityForm
                onSave={handleIdentitySaved}
                isFirstTime={true}
                initialData={extractedIdentity || undefined}
              />
            </div>
          )}

          {currentStep === SetupStep.COMPLETE && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">All Set!</h2>
              <p className="text-sm text-slate-600">
                Your identity is locked and your first persona is ready. Let's start applying!
              </p>
            </div>
          )}
        </div>

        {/* Help Text */}
        {currentStep === SetupStep.UPLOAD_CV && (
          <div className="text-center mt-6">
            <p className="text-xs text-slate-500">
              Tip: Upload a detailed CV for better AI extraction. You can always add more personas later.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// Helper function to extract identity from CV text
// This is a basic implementation - will be replaced with Gemini API in Story 2.1
async function extractIdentityFromCV(cvText: string): Promise<Partial<Identity>> {
  // Simple regex-based extraction for now
  const emailMatch = cvText.match(/[\w\.-]+@[\w\.-]+\.\w+/)
  const phoneMatch = cvText.match(/[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}/)
  const linkedInMatch = cvText.match(/linkedin\.com\/in\/([\w-]+)/)
  const githubMatch = cvText.match(/github\.com\/([\w-]+)/)
  
  // Try to extract name (usually first line or after "Name:" pattern)
  const nameMatch = cvText.match(/^([A-Z][a-z]+ [A-Z][a-z]+)/m) || 
                    cvText.match(/Name[:\s]+([A-Z][a-z]+ [A-Z][a-z]+)/i)

  return {
    fullName: nameMatch?.[1]?.trim() || '',
    email: emailMatch?.[0] || '',
    phoneNumber: phoneMatch?.[0] || '',
    linkedIn: linkedInMatch?.[0] || '',
    github: githubMatch?.[0] || '',
    portfolio: '',
    location: '',
    bio: ''
  }
}
