import { getB2UploadService } from '@/app/lib/services/b2-upload';

export async function refreshSignedUrl(
  filePath: string,
  fileName?: string
): Promise<string> {
  try {
    const b2 = getB2UploadService();
    return await b2.getSignedUrl(filePath, {
      fileName: fileName,
      validForHours: 24, // Refresh for 24 hours
    });
  } catch (error) {
    console.error('Failed to refresh signed URL:', error);
    throw error;
  }
}

// Check if URL is expired
export function isUrlExpired(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const authParam = urlObj.searchParams.get('Authorization');
    
    if (!authParam) return true;
    
    // Parse JWT-like token (not actual JWT, but similar concept)
    // Backblaze tokens have expiration timestamps
    const tokenParts = authParam.split('_');
    if (tokenParts.length < 3) return true;
    
    const expiryTimestamp = parseInt(tokenParts[2], 10);
    const currentTime = Math.floor(Date.now() / 1000);
    
    return currentTime > expiryTimestamp;
  } catch {
    return true;
  }
}