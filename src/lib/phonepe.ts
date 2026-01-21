import crypto from 'crypto'
import axios from 'axios'

// PhonePe Payment Gateway API configuration (New Format)
const PHONEPE_MODE = process.env.PHONEPE_MODE || 'UAT'
const PHONEPE_CLIENT_ID = process.env.PHONEPE_MERCHANT_ID! // Client ID (Merchant ID)
const PHONEPE_CLIENT_SECRET = process.env.PHONEPE_SALT_KEY! // Client Secret (Salt Key)
const PHONEPE_CLIENT_VERSION = process.env.PHONEPE_SALT_INDEX || '1' // Client Version (Salt Index)

// API Base URL - PhonePe Payment Gateway
const PHONEPE_BASE_URL = PHONEPE_MODE === 'PRODUCTION'
  ? 'https://api.phonepe.com/apis/hermes'
  : 'https://api-preprod.phonepe.com/apis/pg-sandbox'

export interface PhonePePaymentRequest {
  merchantTransactionId: string
  amount: number
  merchantUserId: string
  redirectUrl: string
  redirectMode: string
  callbackUrl: string
  mobileNumber?: string
  paymentInstrument: {
    type: string
  }
}

/**
 * Generate X-VERIFY signature for PhonePe Payment Gateway
 * Format: Base64(payload) + endpoint + clientSecret -> SHA256 -> hex + ### + clientVersion
 */
export function generateSignature(base64Payload: string, endpoint: string): string {
  const stringToHash = base64Payload + endpoint + PHONEPE_CLIENT_SECRET
  const sha256Hash = crypto.createHash('sha256').update(stringToHash).digest('hex')
  return `${sha256Hash}###${PHONEPE_CLIENT_VERSION}`
}

/**
 * Verify callback signature from PhonePe
 */
export function verifyCallbackSignature(base64Response: string, xVerifyHeader: string): boolean {
  const [receivedSignature] = xVerifyHeader.split('###')
  const stringToHash = base64Response + '/pg/v1/status' + PHONEPE_CLIENT_SECRET
  const expectedSignature = crypto.createHash('sha256').update(stringToHash).digest('hex')
  return receivedSignature === expectedSignature
}

/**
 * Create PhonePe payment using Payment Gateway API
 */
export async function createPhonePePayment(paymentData: PhonePePaymentRequest) {
  try {
    // Create request payload
    const payload = {
      merchantId: PHONEPE_CLIENT_ID,
      merchantTransactionId: paymentData.merchantTransactionId,
      merchantUserId: paymentData.merchantUserId,
      amount: paymentData.amount,
      redirectUrl: paymentData.redirectUrl,
      redirectMode: paymentData.redirectMode,
      callbackUrl: paymentData.callbackUrl,
      mobileNumber: paymentData.mobileNumber,
      paymentInstrument: paymentData.paymentInstrument,
    }
    
    console.log('PhonePe payload:', JSON.stringify(payload, null, 2))
    
    // Convert payload to Base64
    const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64')
    console.log('PhonePe Base64 payload:', base64Payload)
    
    // Generate X-VERIFY signature
    const signature = generateSignature(base64Payload, '/pg/v1/pay')
    console.log('PhonePe X-VERIFY signature:', signature)

    // Make API request - PhonePe Payment Gateway format
    const response = await axios.post(
      `${PHONEPE_BASE_URL}/pg/v1/pay`,
      {
        request: base64Payload
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': signature,
        },
      }
    )

    console.log('PhonePe response:', JSON.stringify(response.data, null, 2))
    return response.data
  } catch (error: any) {
    console.error('PhonePe payment creation error:', error.response?.data || error.message)
    if (error.response) {
      console.error('Error status:', error.response.status)
      console.error('Error headers:', error.response.headers)
      console.error('Full error response:', JSON.stringify(error.response.data, null, 2))
    }
    throw error
  }
}

/**
 * Check payment status using Payment Gateway API
 */
export async function checkPaymentStatus(merchantTransactionId: string) {
  try {
    const endpoint = `/pg/v1/status/${PHONEPE_CLIENT_ID}/${merchantTransactionId}`
    
    // Generate X-VERIFY signature for status check
    const stringToHash = endpoint + PHONEPE_CLIENT_SECRET
    const sha256Hash = crypto.createHash('sha256').update(stringToHash).digest('hex')
    const signature = `${sha256Hash}###${PHONEPE_CLIENT_VERSION}`

    const response = await axios.get(
      `${PHONEPE_BASE_URL}${endpoint}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': signature,
          'X-MERCHANT-ID': PHONEPE_CLIENT_ID,
        },
      }
    )

    console.log('PhonePe status response:', JSON.stringify(response.data, null, 2))
    return response.data
  } catch (error: any) {
    console.error('PhonePe status check error:', error.response?.data || error.message)
    throw error
  }
}

export { PHONEPE_CLIENT_ID as PHONEPE_MERCHANT_ID, PHONEPE_BASE_URL }


