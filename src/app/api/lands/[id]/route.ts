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

    const land = database.getLandById(landId);
    
    if (!land) {
      return NextResponse.json(
        { error: 'Land not found' },
        { status: 404 }
      );
    }

    // Check ownership
    if (land.owner_address !== address) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Parse coordinates from JSON string
    const landWithParsedCoords = {
      ...land,
      coordinates: land.coordinates ? JSON.parse(land.coordinates) : null
    };

    return NextResponse.json({ 
      success: true,
      data: landWithParsedCoords 
    });
  } catch (error) {
    console.error('❌ Get land error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { address, ...updates } = await request.json();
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

    // Handle coordinates update
    if (updates.coordinates) {
      updates.coordinates = JSON.stringify(updates.coordinates);
    }

    database.updateLand(landId, updates);

    return NextResponse.json({ 
      success: true,
      data: { id: landId, ...updates }
    });
  } catch (error) {
    console.error('❌ Update land error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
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

    // Check if land has plants
    const plants = database.getPlantsByLand(landId);
    if (plants.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete land that has plants. Please remove plants first.' },
        { status: 400 }
      );
    }

    database.deleteLand(landId);

    return NextResponse.json({ 
      success: true,
      message: 'Land deleted successfully'
    });
  } catch (error) {
    console.error('❌ Delete land error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}