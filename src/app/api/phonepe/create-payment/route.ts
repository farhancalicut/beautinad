import { NextRequest, NextResponse } from 'next/server'
import { createPhonePePayment } from '@/lib/phonepe'

export async function POST(req: NextRequest) {
  try {
    const { amount, merchantTransactionId, merchantUserId, mobileNumber } = await req.json()

    // Validate amount
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      )
    }

    // Get the base URL from request headers
    const protocol = req.headers.get('x-forwarded-proto') || 'http'
    const host = req.headers.get('host')
    const baseUrl = `${protocol}://${host}`

    // Create PhonePe payment request
    const paymentRequest: any = {
      merchantTransactionId,
      merchantUserId,
      amount: amount * 100, // Convert to paise
      redirectUrl: `${baseUrl}/payment-return?transactionId=${merchantTransactionId}`,
      redirectMode: 'REDIRECT',
      callbackUrl: `${baseUrl}/api/phonepe/callback`,
      paymentInstrument: {
        type: 'PAY_PAGE',
      },
    }

    // Only add mobileNumber if provided
    if (mobileNumber) {
      paymentRequest.mobileNumber = mobileNumber
    }

    console.log('PhonePe payment request:', JSON.stringify(paymentRequest, null, 2))

    const response = await createPhonePePayment(paymentRequest)

    if (response.success) {
      return NextResponse.json({
        success: true,
        paymentUrl: response.data.instrumentResponse.redirectInfo.url,
        merchantTransactionId,
      })
    } else {
      throw new Error(response.message || 'Payment creation failed')
    }
  } catch (error: any) {
    console.error('Error creating PhonePe payment:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create payment' },
      { status: 500 }
    )
  }
}
