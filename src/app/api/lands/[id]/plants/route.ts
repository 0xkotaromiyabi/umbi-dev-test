import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/db';

interface RouteParams {
  params: {
    id: string;
  };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    const landId = parseInt(params.id);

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

    // Check land exists and ownership
    const land = database.getLandById(landId);
    if (!land) {
      return NextResponse.json(
        { error: 'Land not found' },
        { status: 404 }
      );
    }

    if (land.owner_address !== address) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    const plants = database.getPlantsByLand(landId);

    return NextResponse.json({ 
      success: true,
      data: plants 
    });
  } catch (error) {
    console.error('❌ Get land plants error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}