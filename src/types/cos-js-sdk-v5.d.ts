declare module 'cos-js-sdk-v5' {
  interface COSOptions {
    SecretId?: string;
    SecretKey?: string;
    FileParallelLimit?: number;
    ChunkParallelLimit?: number;
    ChunkSize?: number;
    Protocol?: string;
    getAuthorization?: (
      options: { Method: string; Key: string; Query?: Record<string, unknown>; Headers?: Record<string, unknown> },
      callback: (data: { Authorization: string; XCosSecurityToken?: string; Token?: string }) => void
    ) => void;
  }

  interface PutObjectOptions {
    Bucket: string;
    Region: string;
    Key: string;
    Body: File | Blob | string;
    onProgress?: (progressData: { percent: number }) => void;
  }

  interface COSUploadResult {
    ETag: string;
    Location: string;
    statusCode: number;
  }

  type COSCallback = (err: Error | null, data: COSUploadResult & Record<string, unknown>) => void;

  export default class COS {
    constructor(options: COSOptions);
    putObject(options: PutObjectOptions, callback: COSCallback): void;
  }
}

