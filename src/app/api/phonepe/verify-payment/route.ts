import { NextRequest, NextResponse } from 'next/server'
import { checkPaymentStatus } from '@/lib/phonepe'
import { db } from '@/lib/firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

export async function POST(req: NextRequest) {
  try {
    const { merchantTransactionId, orderData } = await req.json()

    if (!merchantTransactionId) {
      return NextResponse.json(
        { error: 'Missing transaction ID' },
        { status: 400 }
      )
    }

    // Check payment status with PhonePe
    const statusResponse = await checkPaymentStatus(merchantTransactionId)

    if (!statusResponse.success || statusResponse.code !== 'PAYMENT_SUCCESS') {
      return NextResponse.json(
        { 
          error: 'Payment not successful',
          code: statusResponse.code,
          message: statusResponse.message 
        },
        { status: 400 }
      )
    }

    // Payment is successful, save order to Firestore
    const order = await addDoc(collection(db, 'orders'), {
      ...orderData,
      phonePeTransactionId: statusResponse.data.transactionId,
      merchantTransactionId: merchantTransactionId,
      paymentStatus: 'completed',
      status: 'confirmed',
      paymentMethod: 'phonepe',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return NextResponse.json({
      success: true,
      orderId: order.id,
      transactionId: statusResponse.data.transactionId,
      message: 'Payment verified and order created successfully',
    })
  } catch (error: any) {
    console.error('Error verifying PhonePe payment:', error)
    return NextResponse.json(
      { error: error.message || 'Payment verification failed' },
      { status: 500 }
    )
  }
}
