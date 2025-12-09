/**
 * Base error class for all transport errors
 * Follows "fail fast, no fallbacks" principle
 */
export class TransportError extends Error {
    code;
    address;
    constructor(message, code, address) {
        super(message);
        this.code = code;
        this.address = address;
        this.name = 'TransportError';
        Error.captureStackTrace?.(this, TransportError);
    }
}
/**
 * Standard transport error codes
 */
export var TransportErrorCode;
(function (TransportErrorCode) {
    TransportErrorCode["CONNECTION_REFUSED"] = "CONNECTION_REFUSED";
    TransportErrorCode["NETWORK_UNREACHABLE"] = "NETWORK_UNREACHABLE";
    TransportErrorCode["TIMEOUT"] = "TIMEOUT";
    TransportErrorCode["ADDRESS_IN_USE"] = "ADDRESS_IN_USE";
    TransportErrorCode["CONNECTION_RESET"] = "CONNECTION_RESET";
    TransportErrorCode["CONNECTION_CLOSED"] = "CONNECTION_CLOSED";
    TransportErrorCode["INVALID_ADDRESS"] = "INVALID_ADDRESS";
    TransportErrorCode["NOT_CONNECTED"] = "NOT_CONNECTED";
    TransportErrorCode["ALREADY_LISTENING"] = "ALREADY_LISTENING";
})(TransportErrorCode || (TransportErrorCode = {}));
//# sourceMappingURL=errors.js.map