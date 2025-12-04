export async function testApiKey(apiKey: string): Promise<{ ok: boolean; message?: string }> {
  try {
    // Basic validation
    if (!apiKey || apiKey.trim().length === 0) {
      return { ok: false, message: 'API Key is empty' }
    }

    // Quick check using a known model listing endpoint as a health check.
    // NOTE: For Google Gemini, the exact endpoint and auth method may differ.
    // We'll use OpenAI-compatible /v1/models here, but if you use Gemini change accordingly.
    const res = await fetch('https://api.openai.com/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    })

    // If we get a 2xx status, consider it valid
    if (res.ok) {
      return { ok: true }
    }

    // If unauthorized, return clear message
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: 'Unauthorized - invalid API key' }
    }

    // Other non-200
    return { ok: false, message: `Server returned status ${res.status}` }
  } catch (error: any) {
    console.error('testApiKey error', error)
    // Network errors or CORS may appear - fall back to local validation
    return { ok: false, message: error?.message || 'Network error' }
  }
}
