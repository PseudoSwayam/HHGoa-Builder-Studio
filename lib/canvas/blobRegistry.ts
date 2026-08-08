export class BlobRegistry {
  private static instance: BlobRegistry;
  private blobs: Map<string, string> = new Map();

  private constructor() {}

  public static getInstance(): BlobRegistry {
    if (!BlobRegistry.instance) {
      BlobRegistry.instance = new BlobRegistry();
    }
    return BlobRegistry.instance;
  }

  public register(id: string, file: File | Blob): string {
    this.revoke(id); // Revoke existing if any
    const url = URL.createObjectURL(file);
    this.blobs.set(id, url);
    return url;
  }

  public get(id: string): string | undefined {
    return this.blobs.get(id);
  }

  public revoke(id: string): void {
    const url = this.blobs.get(id);
    if (url) {
      URL.revokeObjectURL(url);
      this.blobs.delete(id);
    }
  }

  public revokeAll(): void {
    this.blobs.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    this.blobs.clear();
  }
}

export const blobRegistry = BlobRegistry.getInstance();
