import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { uploadToB2 } from '@/app/lib/services/b2-upload';

// Maximum file size: 5MB
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Allowed file types for profile pictures
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string || 'profile';
    const userId = (session.user as any).id;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { 
          error: 'Invalid file type. Allowed types: JPEG, PNG, GIF, WebP',
          allowedTypes: ALLOWED_MIME_TYPES
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { 
          error: `File too large. Maximum size: ${MAX_FILE_SIZE / 1024 / 1024}MB`,
          maxSize: MAX_FILE_SIZE
        },
        { status: 400 }
      );
    }

    // Determine folder based on type
    let folder = 'uploads';
    if (type === 'profile') {
      folder = `profile-pictures/${userId}`;
    } else if (type === 'certificate') {
      folder = `certificates/${userId}`;
    } else if (type === 'document') {
      folder = `documents/${userId}`;
    }

    // Upload to Backblaze B2
    const uploadResult = await uploadToB2(file, folder, {
      user_id: userId,
      user_email: session.user.email || '',
      upload_type: type,
      original_filename: file.name,
    });

    // Return the signed URL to the client
    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        url: uploadResult.downloadUrl,
        fileName: uploadResult.fileName,
        filePath: uploadResult.filePath,
        fileId: uploadResult.fileId,
        size: uploadResult.size,
        contentType: uploadResult.contentType,
        uploadedAt: uploadResult.uploadedAt,
      }
    });

  } catch (error: any) {
    console.error('Upload error:', error);
    
    // Handle specific errors
    if (error.message.includes('File size exceeds')) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    if (error.message.includes('File type')) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    if (error.message.includes('Missing B2 configuration')) {
      console.error('B2 configuration missing. Please check environment variables.');
      return NextResponse.json(
        { error: 'File upload service is not configured' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to upload file. Please try again.' },
      { status: 500 }
    );
  }
}

// Optional: GET endpoint to generate new signed URL for a file
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const filePath = searchParams.get('path');
    const fileName = searchParams.get('filename');

    if (!filePath) {
      return NextResponse.json(
        { error: 'File path is required' },
        { status: 400 }
      );
    }

    const b2 = getB2UploadService();
    const signedUrl = await b2.getSignedUrl(filePath, {
      fileName: fileName || undefined,
      validForHours: 24, // 24 hours
    });

    return NextResponse.json({
      success: true,
      url: signedUrl,
      expiresIn: '24 hours'
    });

  } catch (error) {
    console.error('Error generating signed URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate download URL' },
      { status: 500 }
    );
  }
}