import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Address is required' },
        { status: 400 }
      );
    }

    // Check if user has signed terms
    const user = database.getUserByAddress(address);
    if (!user?.is_signed) {
      return NextResponse.json(
        { error: 'User must sign terms first' },
        { status: 403 }
      );
    }

    // Fetch quests
    const quests = database.getQuests();

    return NextResponse.json({ quests });
  } catch (error) {
    console.error('Quests fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}