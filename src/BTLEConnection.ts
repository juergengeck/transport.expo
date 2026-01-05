import { EventEmitter } from 'events'
import type { Connection, TransportAddress } from '@transport/core'
import { btleService, GATT_SERVICES } from '@lama/one.btle'

/**
 * BTLE Connection implementation for transport layer
 * Wraps BTLEService for bidirectional data transfer over GATT characteristics
 */
export class BTLEConnection extends EventEmitter implements Connection {
  readonly address: TransportAddress
  readonly localAddress: TransportAddress
  private _connected: boolean = true
  private dataHandler: ((msg: any) => void) | null = null
  private disconnectHandler: ((device: any) => void) | null = null

  constructor(
    private readonly deviceId: string,
    remoteAddress: TransportAddress
  ) {
    super()
    this.address = remoteAddress
    // Local address is the device itself (no meaningful local address for BTLE)
    this.localAddress = {
      host: 'local',
      port: 0,
      protocol: 'btle',
      deviceId: 'self'
    }
    this.setupEventListeners()
  }

  get connected(): boolean {
    return this._connected
  }

  private setupEventListeners(): void {
    // Listen for incoming data on MESSAGE_RX characteristic
    this.dataHandler = (msg: any) => {
      if (msg.deviceId === this.deviceId &&
          msg.characteristicUUID === GATT_SERVICES.LAMA_P2P.MESSAGE_RX) {
        this.emit('data', msg.data)
      }
    }
    btleService.on('dataReceived', this.dataHandler)

    // Listen for disconnection
    this.disconnectHandler = (device: any) => {
      if (device.id === this.deviceId) {
        this._connected = false
        this.emit('close')
      }
    }
    btleService.on('deviceDisconnected', this.disconnectHandler)
  }

  async send(data: Uint8Array): Promise<void> {
    if (!this._connected) {
      throw new Error('Connection closed')
    }

    await btleService.writeCharacteristic(
      this.deviceId,
      GATT_SERVICES.LAMA_P2P.SERVICE,
      GATT_SERVICES.LAMA_P2P.MESSAGE_TX,
      data
    )
  }

  async close(): Promise<void> {
    if (!this._connected) return

    // Remove event listeners
    if (this.dataHandler) {
      btleService.off('dataReceived', this.dataHandler)
      this.dataHandler = null
    }
    if (this.disconnectHandler) {
      btleService.off('deviceDisconnected', this.disconnectHandler)
      this.disconnectHandler = null
    }

    // Disconnect from device
    await btleService.disconnectDevice(this.deviceId)
    this._connected = false
    this.emit('close')
  }
}
