import B2 from 'backblaze-b2';
import { v4 as uuidv4 } from 'uuid';

export interface B2Config {
  accountId: string;
  applicationKey: string;
  bucketId: string;
  bucketName: string;
  region: string;
}

export interface UploadOptions {
  folder?: string;
  contentType?: string;
  metadata?: Record<string, string>;
  fileName?: string;
  maxFileSize?: number; // in bytes
  allowedMimeTypes?: string[];
}

export interface UploadResult {
  success: boolean;
  fileId: string;
  fileName: string;
  filePath: string;
  downloadUrl: string; // Private signed URL
  publicUrl?: string; // Only if bucket is public
  size: number;
  contentType: string;
  uploadedAt: Date;
  expiresAt?: Date;
  metadata?: Record<string, string>;
}

export interface SignedUrlOptions {
  validForHours?: number;
  responseHeaders?: Record<string, string>;
  fileName?: string;
}

class B2UploadService {
  private b2: B2;
  private config: B2Config;
  private authorized: boolean = false;
  private baseUrl: string;

  constructor(config: B2Config) {
    this.config = config;
    this.b2 = new B2({
      applicationKeyId: config.accountId,
      applicationKey: config.applicationKey,
    });
    this.baseUrl = `https://f002.backblazeb2.com/file/${config.bucketName}/`;
  }

  private async authorize(): Promise<void> {
    if (!this.authorized) {
      try {
        await this.b2.authorize();
        this.authorized = true;
      } catch (error) {
        console.error('B2 Authorization failed:', error);
        throw new Error('Failed to authorize with Backblaze B2');
      }
    }
  }

  // Validate file before upload
  private validateFile(file: File, options: UploadOptions = {}): void {
    const maxSize = options.maxFileSize || 10 * 1024 * 1024; // 10MB default
    const allowedTypes = options.allowedMimeTypes || [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (file.size > maxSize) {
      throw new Error(`File size exceeds limit of ${maxSize / 1024 / 1024}MB`);
    }

    if (!allowedTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} is not allowed`);
    }
  }

  // Generate secure file name
  private generateFileName(originalName: string, folder?: string): string {
    const extension = originalName.split('.').pop()?.toLowerCase() || '';
    const timestamp = Date.now();
    const uniqueId = uuidv4().split('-')[0];
    const safeName = `${timestamp}-${uniqueId}.${extension}`;
    
    return folder ? `${folder}/${safeName}` : safeName;
  }

  // Upload file to B2
  async uploadFile(
    file: File,
    options: UploadOptions = {}
  ): Promise<UploadResult> {
    try {
      await this.authorize();
      
      // Validate file
      this.validateFile(file, options);

      // Generate file path
      const filePath = options.fileName || this.generateFileName(file.name, options.folder);
      
      // Get upload URL
      const uploadUrlResponse = await this.b2.getUploadUrl({
        bucketId: this.config.bucketId,
      });

      const uploadUrl = uploadUrlResponse.data.uploadUrl;
      const authToken = uploadUrlResponse.data.authorizationToken;

      // Convert file to buffer
      const fileBuffer = Buffer.from(await file.arrayBuffer());
      const contentType = options.contentType || file.type;

      // Prepare headers for upload
      const headers: Record<string, string> = {
        'Authorization': authToken,
        'Content-Type': contentType,
        'X-Bz-File-Name': encodeURIComponent(filePath),
        'X-Bz-Content-Sha1': 'do_not_verify',
        'X-Bz-Info-src_last_modified_millis': Date.now().toString(),
        'X-Bz-Info-original_filename': encodeURIComponent(file.name),
        'X-Bz-Info-uploaded_by': 'faculty-management-system',
      };

      // Add custom metadata
      if (options.metadata) {
        Object.entries(options.metadata).forEach(([key, value]) => {
          headers[`X-Bz-Info-${key}`] = encodeURIComponent(value);
        });
      }

      // Upload file
      const uploadResponse = await this.b2.uploadFile({
        uploadUrl: uploadUrl,
        uploadAuthToken: authToken,
        fileName: filePath,
        data: fileBuffer,
        contentLength: fileBuffer.length,
        mime: contentType,
        hash: 'do_not_verify',
      });

      if (!uploadResponse.data.fileId) {
        throw new Error('Upload failed: No file ID returned');
      }

      // Generate signed download URL (private bucket)
      const signedUrl = await this.getSignedUrl(filePath, {
        validForHours: 24 * 7, // 7 days default
        fileName: file.name,
      });

      return {
        success: true,
        fileId: uploadResponse.data.fileId,
        fileName: filePath,
        filePath: filePath,
        downloadUrl: signedUrl,
        size: file.size,
        contentType: contentType,
        uploadedAt: new Date(),
        metadata: options.metadata,
      };

    } catch (error: any) {
      console.error('B2 Upload Error:', error);
      throw new Error(`Upload failed: ${error.message}`);
    }
  }

  // Get signed URL for private files
  async getSignedUrl(
    filePath: string,
    options: SignedUrlOptions = {}
  ): Promise<string> {
    try {
      await this.authorize();

      // Default to 7 days validity
      const validSeconds = (options.validForHours || 24 * 7) * 3600;

      // Get download authorization
      const authResponse = await this.b2.getDownloadAuthorization({
        bucketId: this.config.bucketId,
        fileNamePrefix: filePath,
        validDurationInSeconds: validSeconds,
      });

      const downloadAuthToken = authResponse.data.authorizationToken;
      
      // Construct signed URL
      const encodedFilePath = encodeURIComponent(filePath);
      const signedUrl = `${this.baseUrl}${encodedFilePath}?Authorization=${downloadAuthToken}`;

      // Add response headers if specified
      if (options.responseHeaders) {
        const headerParams = new URLSearchParams();
        Object.entries(options.responseHeaders).forEach(([key, value]) => {
          headerParams.append(`response-${key.toLowerCase()}`, value);
        });
        signedUrl + '&' + headerParams.toString();
      }

      // Add suggested filename for download
      if (options.fileName) {
        const params = new URLSearchParams();
        params.append('response-content-disposition', `attachment; filename="${encodeURIComponent(options.fileName)}"`);
        signedUrl + '&' + params.toString();
      }

      return signedUrl;

    } catch (error: any) {
      console.error('Error generating signed URL:', error);
      throw new Error(`Failed to generate download URL: ${error.message}`);
    }
  }

  // Delete file from B2
  async deleteFile(fileId: string, fileName: string): Promise<boolean> {
    try {
      await this.authorize();

      await this.b2.deleteFileVersion({
        fileId: fileId,
        fileName: fileName,
      });

      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  // Get file info
  async getFileInfo(fileId: string) {
    try {
      await this.authorize();

      const response = await this.b2.getFileInfo({
        fileId: fileId,
      });

      return response.data;
    } catch (error) {
      console.error('Error getting file info:', error);
      throw error;
    }
  }

  // List files in folder
  async listFiles(prefix?: string, maxFiles: number = 100) {
    try {
      await this.authorize();

      const response = await this.b2.listFileNames({
        bucketId: this.config.bucketId,
        prefix: prefix,
        maxFileCount: maxFiles,
      });

      return response.data.files;
    } catch (error) {
      console.error('Error listing files:', error);
      throw error;
    }
  }
}

// Singleton instance
let b2Instance: B2UploadService | null = null;

export function getB2UploadService(): B2UploadService {
  if (!b2Instance) {
    const config: B2Config = {
      accountId: process.env.B2_ACCOUNT_ID!,
      applicationKey: process.env.B2_APPLICATION_KEY!,
      bucketId: process.env.B2_BUCKET_ID!,
      bucketName: process.env.B2_BUCKET_NAME!,
      region: process.env.B2_REGION || 'us-west-002',
    };

    // Validate config
    for (const [key, value] of Object.entries(config)) {
      if (!value && key !== 'region') {
        throw new Error(`Missing B2 configuration: ${key}`);
      }
    }

    b2Instance = new B2UploadService(config);
  }
  return b2Instance;
}

// Helper function to upload files from API route
export async function uploadToB2(
  file: File,
  folder: string,
  metadata?: Record<string, string>
): Promise<UploadResult> {
  const b2 = getB2UploadService();
  
  const result = await b2.uploadFile(file, {
    folder: folder,
    metadata: {
      ...metadata,
      uploaded_at: new Date().toISOString(),
    },
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedMimeTypes: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
    ],
  });

  return result;
}