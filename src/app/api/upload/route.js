import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'ไม่มีไฟล์' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // สร้างชื่อไฟล์ที่ไม่ซ้ำ
    const timestamp = Date.now();
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${originalName.split('.')[0]}_${timestamp}.${originalName.split('.').pop()}`;

    // สร้างโฟลเดอร์ uploads ถ้ายังไม่มี
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    
    try {
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }
    } catch (mkdirError) {
      console.error('Mkdir error:', mkdirError);
    }

    // บันทึกไฟล์
    const filepath = join(uploadDir, filename);
    
    try {
      await writeFile(filepath, buffer);
      console.log('File saved to:', filepath);
    } catch (writeError) {
      console.error('Write file error:', writeError);
      return NextResponse.json({ 
        error: 'ไม่สามารถบันทึกไฟล์: ' + writeError.message 
      }, { status: 500 });
    }

    // ส่งกลับ URL ของรูปภาพ
    const imageUrl = `/uploads/${filename}`;

    return NextResponse.json({ 
      success: true, 
      url: imageUrl,
      filename: filename,
      path: filepath
    });
  } catch (error) {
    console.error('Upload Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
