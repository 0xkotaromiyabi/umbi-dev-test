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

    const lands = database.getLandsByOwner(address);
    
    // Parse coordinates from JSON string
    const landsWithParsedCoords = lands.map(land => ({
      ...land,
      coordinates: land.coordinates ? JSON.parse(land.coordinates) : null
    }));

    return NextResponse.json({ 
      success: true,
      data: landsWithParsedCoords 
    });
  } catch (error) {
    console.error('❌ Get lands error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { address, ...landData } = await request.json();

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
    if (!landData.name || !landData.area || !landData.location || !landData.soilType) {
      return NextResponse.json(
        { error: 'Missing required fields: name, area, location, soilType' },
        { status: 400 }
      );
    }

    const landId = database.createLand({
      ...landData,
      ownerAddress: address
    });

    return NextResponse.json({ 
      success: true,
      data: { id: landId, ...landData }
    }, { status: 201 });
  } catch (error) {
    console.error('❌ Create land error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}