import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    console.log('🔍 Checking auth status for:', address);

    if (!address) {
      return NextResponse.json(
        { error: 'Address is required' },
        { status: 400 }
      );
    }

    const user = database.getUserByAddress(address);
    console.log('📊 User found:', user);
    
    return NextResponse.json({ 
      isSigned: !!user?.is_signed 
    });
  } catch (error) {
    console.error('❌ Status check error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}