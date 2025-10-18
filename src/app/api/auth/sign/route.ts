import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/db';
import { verifyMessage } from 'viem';

export async function POST(request: NextRequest) {
  try {
    const { address, signature } = await request.json();

    if (!address || !signature) {
      return NextResponse.json(
        { error: 'Address and signature are required' },
        { status: 400 }
      );
    }

    // Verify signature
    const message = `I'm address ${address} and I accept the Terms and Conditions.`;
    const isValid = await verifyMessage({
      address: address as `0x${string}`,
      message,
      signature: signature as `0x${string}`,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    // Store in database
    database.createUser(address, signature);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Sign error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}