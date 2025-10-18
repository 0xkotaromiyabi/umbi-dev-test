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

    const treatments = database.getTreatmentsByOwner(address);
    
    // Parse materials from JSON string
    const treatmentsWithParsedMaterials = treatments.map(treatment => ({
      ...treatment,
      materials: treatment.materials ? JSON.parse(treatment.materials) : []
    }));

    return NextResponse.json({ 
      success: true,
      data: treatmentsWithParsedMaterials 
    });
  } catch (error) {
    console.error('❌ Get treatments error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { address, ...treatmentData } = await request.json();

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
    if (!treatmentData.type || !treatmentData.description || !treatmentData.date) {
      return NextResponse.json(
        { error: 'Missing required fields: type, description, date' },
        { status: 400 }
      );
    }

    // Validate that either plantId or landId is provided
    if (!treatmentData.plantId && !treatmentData.landId) {
      return NextResponse.json(
        { error: 'Either plantId or landId must be provided' },
        { status: 400 }
      );
    }

    // Verify plant exists and belongs to user if provided
    if (treatmentData.plantId) {
      const plants = database.getPlantsByOwner(address);
      const plant = plants.find(p => p.id === treatmentData.plantId);
      if (!plant) {
        return NextResponse.json(
          { error: 'Invalid plant or access denied' },
          { status: 400 }
        );
      }
    }

    // Verify land exists and belongs to user if provided
    if (treatmentData.landId) {
      const land = database.getLandById(treatmentData.landId);
      if (!land || land.owner_address !== address) {
        return NextResponse.json(
          { error: 'Invalid land or access denied' },
          { status: 400 }
        );
      }
    }

    const treatmentId = database.createTreatment({
      ...treatmentData,
      ownerAddress: address
    });

    return NextResponse.json({ 
      success: true,
      data: { id: treatmentId, ...treatmentData }
    }, { status: 201 });
  } catch (error) {
    console.error('❌ Create treatment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}