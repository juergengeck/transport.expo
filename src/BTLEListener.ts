import { EventEmitter } from 'events'
import type { Listener, Connection, TransportAddress } from '@transport/core'
import { btleService, GATT_SERVICES } from '@lama/one.btle'
import { BTLEConnection } from './BTLEConnection'

/**
 * BTLE Listener implementation for transport layer
 * Handles peripheral mode (advertising) and incoming connections
 */
export class BTLEListener extends EventEmitter implements Listener {
  readonly address: TransportAddress
  private connectionHandler: ((device: any) => void) | null = null

  constructor(localName: string) {
    super()
    this.address = {
      host: localName,
      port: 0,
      protocol: 'btle',
      serviceUUID: GATT_SERVICES.LAMA_P2P.SERVICE
    }
    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    // Listen for incoming connections (when another device connects to us)
    this.connectionHandler = async (device: any) => {
      // Create connection wrapper for the connected device
      const remoteAddress: TransportAddress = {
        host: device.name || 'unknown',
        port: 0,
        protocol: 'btle',
        deviceId: device.id
      }

      const connection = new BTLEConnection(device.id, remoteAddress)

      // Set up notifications for incoming data
      try {
        await btleService.startNotifications(
          device.id,
          GATT_SERVICES.LAMA_P2P.SERVICE,
          GATT_SERVICES.LAMA_P2P.MESSAGE_RX
        )
      } catch (err) {
        console.warn('[BTLEListener] Failed to start notifications:', err)
      }

      this.emit('connection', connection)
    }
    btleService.on('deviceConnected', this.connectionHandler)
  }

  async close(): Promise<void> {
    // Remove event listeners
    if (this.connectionHandler) {
      btleService.off('deviceConnected', this.connectionHandler)
      this.connectionHandler = null
    }

    // Stop advertising
    await btleService.stopAdvertising()
  }
}
