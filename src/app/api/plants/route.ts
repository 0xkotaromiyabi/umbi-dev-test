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

    const plants = database.getPlantsByOwner(address);

    return NextResponse.json({ 
      success: true,
      data: plants 
    });
  } catch (error) {
    console.error('❌ Get plants error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { address, ...plantData } = await request.json();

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
    if (!plantData.name || !plantData.plantingDate || plantData.quantity === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: name, plantingDate, quantity' },
        { status: 400 }
      );
    }

    // If landId is provided, verify land exists and belongs to user
    if (plantData.landId) {
      const land = database.getLandById(plantData.landId);
      if (!land || land.owner_address !== address) {
        return NextResponse.json(
          { error: 'Invalid land or access denied' },
          { status: 400 }
        );
      }
    }

    const plantId = database.createPlant({
      ...plantData,
      ownerAddress: address
    });

    return NextResponse.json({ 
      success: true,
      data: { id: plantId, ...plantData }
    }, { status: 201 });
  } catch (error) {
    console.error('❌ Create plant error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}