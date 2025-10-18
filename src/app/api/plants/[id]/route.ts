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
    const plantId = parseInt(params.id);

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
    const plant = plants.find(p => p.id === plantId);
    
    if (!plant) {
      return NextResponse.json(
        { error: 'Plant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true,
      data: plant 
    });
  } catch (error) {
    console.error('❌ Get plant error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { address, ...updates } = await request.json();
    const plantId = parseInt(params.id);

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
    const plant = plants.find(p => p.id === plantId);
    
    if (!plant) {
      return NextResponse.json(
        { error: 'Plant not found' },
        { status: 404 }
      );
    }

    // If landId is updated, verify land exists and belongs to user
    if (updates.landId) {
      const land = database.getLandById(updates.landId);
      if (!land || land.owner_address !== address) {
        return NextResponse.json(
          { error: 'Invalid land or access denied' },
          { status: 400 }
        );
      }
    }

    // Update plant (you'll need to implement updatePlant in database.ts)
    database.updatePlant(plantId, updates);

    return NextResponse.json({ 
      success: true,
      data: { id: plantId, ...updates }
    });
  } catch (error) {
    console.error('❌ Update plant error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}