export class MpError extends Error {
    constructor(
        message: string,
        public code: string,
        public details?: string,
        public originalError?: Error
    ) {
        super(message);
        this.name = "MpError";
        Object.setPrototypeOf(this, MpError.prototype);
    }
}