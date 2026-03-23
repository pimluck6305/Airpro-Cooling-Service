import { NextResponse } from "next/server";

export async function GET() {
  try {
    const mockProducts = [
      {
        _id: '1',
        name: 'สินค้า 1',
        description: 'คำอธิบายสินค้า 1',
        price: 100,
        image: 'https://via.placeholder.com/300',
        category: 'หมวด 1',
        stock: 10,
        isActive: true,
      },
      {
        _id: '2',
        name: 'สินค้า 2',
        description: 'คำอธิบายสินค้า 2',
        price: 200,
        image: 'https://via.placeholder.com/300',
        category: 'หมวด 2',
        stock: 20,
        isActive: true,
      },
    ];
    
    return NextResponse.json({ success: true, data: mockProducts });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
