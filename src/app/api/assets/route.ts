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

    const assets = database.getAssetsByOwner(address);

    return NextResponse.json({ 
      success: true,
      data: assets 
    });
  } catch (error) {
    console.error('❌ Get assets error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { address, ...assetData } = await request.json();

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

    // Validate required fields
    if (!assetData.name || !assetData.type) {
      return NextResponse.json(
        { error: 'Missing required fields: name, type' },
        { status: 400 }
      );
    }

    const assetId = database.createAsset({
      ...assetData,
      ownerAddress: address
    });

    return NextResponse.json({ 
      success: true,
      data: { id: assetId, ...assetData }
    }, { status: 201 });
  } catch (error) {
    console.error('❌ Create asset error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}