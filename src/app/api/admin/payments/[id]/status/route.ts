import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { paymentVerifications, users, consultations } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Simplified - no auth required
    const { action, adminNotes } = await request.json();

    const { id: idParam } = await params;
    const id = parseInt(idParam);
    if (Number.isNaN(id)) {
      return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const newStatus = action === 'approve' ? 'approved' : 'rejected';
    const now = new Date().toISOString();

    // Get the payment verification record to find the user ID
    const paymentRecord = await db
      .select({ userId: paymentVerifications.userId })
      .from(paymentVerifications)
      .where(eq(paymentVerifications.id, id))
      .limit(1);

    if (!paymentRecord || paymentRecord.length === 0) {
      return NextResponse.json({ error: 'Payment verification not found' }, { status: 404 });
    }

    const userId = paymentRecord[0].userId;

    // Update payment verification status
    const updated = await db
      .update(paymentVerifications)
      .set({
        status: newStatus,
        adminNotes: adminNotes || null,
        verifiedAt: now,
        updatedAt: now,
      })
      .where(eq(paymentVerifications.id, id))
      .returning();

    if (!updated || updated.length === 0) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }

    // Payment approval successful - no automatic actions
    // Admin can separately approve payments and enable chat
    if (action === 'approve') {
      // TODO: Notify astrologer about new consultation request
      // This could be done via email, push notification, or dashboard update
    }

    return NextResponse.json(updated[0], { status: 200 });

  } catch (error) {
    console.error('PATCH admin payment status error:', error);
    return NextResponse.json({
      error: 'Internal server error: ' + error
    }, { status: 500 });
  }
}
