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
    
    const landReports = await Promise.all(
      lands.map(async (land) => {
        const plants = database.getPlantsByLand(land.id);
        const treatments = database.getTreatmentsByOwner(address).filter(t => t.land_id === land.id);

        return {
          land: {
            ...land,
            coordinates: land.coordinates ? JSON.parse(land.coordinates) : null
          },
          plantCount: plants.length,
          treatmentCount: treatments.length,
          plants: plants
        };
      })
    );

    return NextResponse.json({ 
      success: true,
      data: landReports 
    });
  } catch (error) {
    console.error('❌ Get land reports error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}