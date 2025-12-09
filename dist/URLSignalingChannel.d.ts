import type { SignalingChannel } from './SignalingChannel.js';
import type { TransportAddress, SignalingMessage } from './types.js';
/**
 * URL-based signaling channel for manual WebRTC offer/answer exchange
 *
 * Flow:
 * 1. Inviter: transport.connect() → creates offer → sendSignal() → onURLReady fires with offer URL
 * 2. Inviter shares URL with peer (copy/paste, QR code, etc.)
 * 3. Acceptor: receiveURL(offerUrl) → onSignal fires → transport creates answer → sendSignal() → onURLReady fires
 * 4. Acceptor shares answer URL back
 * 5. Inviter: receiveURL(answerUrl) → onSignal fires → connection established
 */
export declare class URLSignalingChannel implements SignalingChannel {
    private signalHandler?;
    private urlReadyHandler?;
    private baseUrl;
    private sessionId;
    private localAddress;
    constructor(options?: {
        baseUrl?: string;
        sessionId?: string;
        localAddress?: TransportAddress;
    });
    /**
     * Send signaling message - encodes to URL and emits via onURLReady
     */
    sendSignal(target: TransportAddress, signal: SignalingMessage): Promise<void>;
    /**
     * Register handler for incoming signals
     */
    onSignal(handler: (from: TransportAddress, signal: SignalingMessage) => void): void;
    /**
     * Register handler for outgoing URLs (called when sendSignal encodes a URL)
     */
    onURLReady(handler: (url: string, signal: SignalingMessage) => void): void;
    /**
     * Receive URL from peer - decodes and triggers onSignal handler
     */
    receiveURL(url: string): void;
    /**
     * Get current session ID
     */
    getSessionId(): string;
    /**
     * Decode URL to extract signaling data
     */
    decodeURL(url: string): {
        sessionId: string;
        from: TransportAddress;
        to: TransportAddress;
        signal: SignalingMessage;
    } | null;
    private encode;
    private decode;
    private generateSessionId;
}
//# sourceMappingURL=URLSignalingChannel.d.ts.map