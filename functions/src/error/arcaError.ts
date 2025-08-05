export class ArcaError extends Error {
    constructor(
      public override message: string,
      public errorCode: string,
      public details?: string,
      public originalError?: any
    ) {
      super(message);
      this.name = 'ArcaError';
    }
}  