import { NextRequest, NextResponse } from 'next/server'
import { verifyCallbackSignature, checkPaymentStatus } from '@/lib/phonepe'
import { db } from '@/lib/firebase'
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const xVerifyHeader = req.headers.get('X-VERIFY') || ''

    // For PhonePe callback, the response is base64 encoded
    const base64Response = body.response
    const decodedResponse = Buffer.from(base64Response, 'base64').toString('utf-8')
    
    // Verify signature
    const isValid = verifyCallbackSignature(base64Response, xVerifyHeader)
    
    if (!isValid) {
      console.error('Invalid signature in PhonePe callback')
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      )
    }

    const responseData = JSON.parse(decodedResponse)
    
    // Check if payment was successful
    if (responseData.code === 'PAYMENT_SUCCESS') {
      const merchantTransactionId = responseData.data.merchantTransactionId
      
      // Get order data from temporary storage or session
      // For now, we'll verify the payment status
      const statusResponse = await checkPaymentStatus(merchantTransactionId)
      
      if (statusResponse.success && statusResponse.code === 'PAYMENT_SUCCESS') {
        // Payment verified successfully
        return NextResponse.json({
          success: true,
          transactionId: statusResponse.data.transactionId,
          merchantTransactionId,
          amount: statusResponse.data.amount / 100, // Convert from paise
        })
      }
    }

    return NextResponse.json(
      { error: 'Payment not successful' },
      { status: 400 }
    )
  } catch (error: any) {
    console.error('Error in PhonePe callback:', error)
    return NextResponse.json(
      { error: 'Callback processing failed' },
      { status: 500 }
    )
  }
}

// Handle GET request for redirect
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams
  const merchantTransactionId = searchParams.get('merchantTransactionId')
  
  if (!merchantTransactionId) {
    return NextResponse.redirect(new URL('/order-success?status=error', req.url))
  }

  try {
    // Check payment status
    const statusResponse = await checkPaymentStatus(merchantTransactionId)
    
    if (statusResponse.success && statusResponse.code === 'PAYMENT_SUCCESS') {
      // Redirect to success page
      return NextResponse.redirect(
        new URL(`/order-success?transactionId=${merchantTransactionId}&status=success`, req.url)
      )
    } else {
      // Payment failed
      return NextResponse.redirect(
        new URL(`/order-success?status=failed&reason=${statusResponse.code}`, req.url)
      )
    }
  } catch (error) {
    console.error('Error checking payment status:', error)
    return NextResponse.redirect(new URL('/order-success?status=error', req.url))
  }
}
