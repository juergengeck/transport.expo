import type { Transport, Connection, Listener, TransportAddress, TransportCredentials, ListenOptions } from '@transport/core'
import { btleService, GATT_SERVICES } from '@lama/one.btle'
import { BTLEConnection } from './BTLEConnection'
import { BTLEListener } from './BTLEListener'

/**
 * BTLE Transport implementation
 * Provides Bluetooth LE connectivity for P2P communication between LAMA devices
 */
export class BTLETransport implements Transport {
  readonly type = 'btle' as const
  private initialized = false

  /**
   * Initialize the BTLE transport
   * Must be called before connect() or listen()
   */
  async initialize(): Promise<boolean> {
    if (this.initialized) return true

    const success = await btleService.initialize()
    if (success) {
      this.initialized = true
    }
    return success
  }

  /**
   * Connect to a BTLE device
   * @param address Must include deviceId for BTLE connections
   */
  async connect(
    address: TransportAddress,
    _credentials?: TransportCredentials
  ): Promise<Connection> {
    if (!this.initialized) {
      await this.initialize()
    }

    if (!address.deviceId) {
      throw new Error('BTLE connection requires deviceId in address')
    }

    // Connect to the device
    const device = await btleService.connectToDevice(address.deviceId)
    if (!device) {
      throw new Error(`Failed to connect to BTLE device: ${address.deviceId}`)
    }

    // Discover services
    await btleService.discoverServices(address.deviceId)

    // Start notifications for incoming messages
    await btleService.startNotifications(
      address.deviceId,
      GATT_SERVICES.LAMA_P2P.SERVICE,
      GATT_SERVICES.LAMA_P2P.MESSAGE_RX
    )

    // Create and return connection wrapper
    return new BTLEConnection(address.deviceId, address)
  }

  /**
   * Listen for incoming BTLE connections (peripheral mode)
   * @param options ListenOptions with optional localName
   */
  async listen(options?: ListenOptions): Promise<Listener> {
    if (!this.initialized) {
      await this.initialize()
    }

    // Use host as local name, or default
    const localName = options?.host || 'LAMA'

    // Start advertising
    await btleService.startAdvertising(localName, [GATT_SERVICES.LAMA_P2P.SERVICE])

    return new BTLEListener(localName)
  }

  /**
   * Cleanup BTLE transport
   */
  async cleanup(): Promise<void> {
    await btleService.cleanup()
    this.initialized = false
  }
}
