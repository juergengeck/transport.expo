/**
 * Base error class for all transport errors
 * Follows "fail fast, no fallbacks" principle
 */
export declare class TransportError extends Error {
    readonly code: TransportErrorCode;
    readonly address?: any | undefined;
    constructor(message: string, code: TransportErrorCode, address?: any | undefined);
}
/**
 * Standard transport error codes
 */
export declare enum TransportErrorCode {
    CONNECTION_REFUSED = "CONNECTION_REFUSED",
    NETWORK_UNREACHABLE = "NETWORK_UNREACHABLE",
    TIMEOUT = "TIMEOUT",
    ADDRESS_IN_USE = "ADDRESS_IN_USE",
    CONNECTION_RESET = "CONNECTION_RESET",
    CONNECTION_CLOSED = "CONNECTION_CLOSED",
    INVALID_ADDRESS = "INVALID_ADDRESS",
    NOT_CONNECTED = "NOT_CONNECTED",
    ALREADY_LISTENING = "ALREADY_LISTENING"
}
//# sourceMappingURL=errors.d.ts.map