/**
 * DHT11 temperature and humidity sensor on an UNBdev.board pin terminal.
 *
 * The DHT11 answers on a single data wire. The micro:bit pulls the line low
 * for 20 ms to ask for a reading; the sensor answers with 40 bits. Each bit
 * is a 50 us low followed by a high pulse: about 27 us high means 0, about
 * 70 us high means 1. The bits form five bytes: humidity, humidity tenths,
 * temperature, temperature tenths (bit 7 = below zero on newer parts), and a
 * checksum.
 *
 * Power the module from the board's 3.3V terminal so its data line never
 * goes above the micro:bit pin's 3.3 V rating. The 3-pin modules include the
 * data pull-up resistor; the pin's internal pull-up is enabled as well.
 *
 * Bit timing is measured with control.micros() and must be confirmed on a
 * real board; see docs/dht11.md for the acceptance gate.
 */
//% color=#00897B icon="" block="UNBdev.board DHT11"
//% weight=340
//% groups='["Read", "Check"]'
namespace UNBdevDHT11 {
    /** UNBdev.board pin terminals. P8 is digital-only, which suits the DHT11. */
    export enum Terminal {
        //% block="P8"
        P8 = 8,
        //% block="P0"
        P0 = 0,
        //% block="P1"
        P1 = 1,
        //% block="P2"
        P2 = 2
    }

    /** Temperature unit. */
    export enum TemperatureUnit {
        //% block="°C"
        Celsius = 0,
        //% block="°F"
        Fahrenheit = 1
    }

    /** Problem with the newest reading. */
    export enum Problem {
        //% block="no problem"
        //% blockIdentity=UNBdevDHT11.problem
        None = 0,
        //% block="sensor not found"
        //% blockIdentity=UNBdevDHT11.problem
        NotFound = 1,
        //% block="sensor not answering"
        //% blockIdentity=UNBdevDHT11.problem
        NotAnswering = 2,
        //% block="bad reading"
        //% blockIdentity=UNBdevDHT11.problem
        BadReading = 3
    }

    /**
     * A problem, to compare with last problem.
     * @param value the problem, eg: UNBdevDHT11.Problem.None
     */
    //% blockId=unbdev_dht11_problem
    //% block="$value"
    //% shim=TD_ID
    //% group="Check"
    //% weight=39
    //% help=github:unbdev-dht11/docs/reference/dht11/problem
    export function problem(value: Problem): Problem {
        return value
    }

    /** The DHT11 can be read at most once per second. */
    export const MIN_INTERVAL_MS = 1000
    /** The sensor needs this long after power-up before its first reading. */
    export const POWER_UP_MS = 1000
    /** How long the start signal holds the line low. The datasheet asks for 18 ms or more. */
    export const START_SIGNAL_MS = 20
    /** A high pulse longer than this is a 1 bit (0 is about 27 us, 1 about 70 us). */
    export const ONE_THRESHOLD_US = 48
    /** Bits in one reading: five bytes. */
    export const BITS = 40

    // Longest the sensor may take for its response pulses (80 us each) and
    // for any part of a bit, with a wide margin for interrupt delays.
    const RESPONSE_TIMEOUT_US = 250
    const BIT_TIMEOUT_US = 200

    /** Map a terminal to the micro:bit digital pin. */
    //% blockHidden=true
    export function pinFor(terminal: Terminal): DigitalPin {
        if (terminal == Terminal.P0) return DigitalPin.P0
        if (terminal == Terminal.P1) return DigitalPin.P1
        if (terminal == Terminal.P2) return DigitalPin.P2
        return DigitalPin.P8
    }

    /**
     * Turn the 40 measured high-pulse lengths (us) into 5 bytes, most
     * significant bit first. Returns an empty array for the wrong number of
     * pulses.
     */
    //% blockHidden=true
    export function bytesFromPulses(highUs: number[]): number[] {
        if (highUs.length != BITS) return []
        const bytes: number[] = []
        for (let b = 0; b < 5; b++) {
            let value = 0
            for (let i = 0; i < 8; i++) {
                value = (value << 1) | (highUs[b * 8 + i] > ONE_THRESHOLD_US ? 1 : 0)
            }
            bytes.push(value)
        }
        return bytes
    }

    /** True when the fifth byte is the low 8 bits of the sum of the first four. */
    //% blockHidden=true
    export function checksumOk(bytes: number[]): boolean {
        if (bytes.length != 5) return false
        return ((bytes[0] + bytes[1] + bytes[2] + bytes[3]) & 0xff) == bytes[4]
    }

    /** Relative humidity in percent from the first two bytes. */
    //% blockHidden=true
    export function humidityFromBytes(bytes: number[]): number {
        return bytes[0] + bytes[1] / 10
    }

    /**
     * Temperature in °C from bytes 2 and 3. Newer DHT11 parts set bit 7 of
     * the tenths byte for temperatures below zero.
     */
    //% blockHidden=true
    export function temperatureFromBytes(bytes: number[]): number {
        const value = bytes[2] + (bytes[3] & 0x7f) / 10
        return (bytes[3] & 0x80) ? -value : value
    }

    /**
     * Check a decoded reading: the checksum must match, the values must be
     * possible for a DHT11, and an all-zero reading (a line that never went
     * high) is rejected.
     */
    //% blockHidden=true
    export function problemForBytes(bytes: number[]): Problem {
        if (!checksumOk(bytes)) return Problem.BadReading
        if (bytes[0] == 0 && bytes[1] == 0 && bytes[2] == 0 && bytes[3] == 0) return Problem.BadReading
        const humidity = humidityFromBytes(bytes)
        const temperature = temperatureFromBytes(bytes)
        if (humidity > 100) return Problem.BadReading
        if (temperature < -20 || temperature > 60) return Problem.BadReading
        return Problem.None
    }

    /** Convert °C to °F. */
    //% blockHidden=true
    export function toFahrenheit(celsius: number): number {
        return celsius * 9 / 5 + 32
    }

    // Wait until the pin reads `level`. False after `timeoutUs`. A negative
    // difference (the microsecond counter wrapped) also counts as a timeout,
    // so the loop can never hang.
    function waitForLevel(pin: DigitalPin, level: number, timeoutUs: number): boolean {
        const start = control.micros()
        while (pins.digitalReadPin(pin) != level) {
            const elapsed = control.micros() - start
            if (elapsed < 0 || elapsed > timeoutUs) return false
        }
        return true
    }

    /**
     * One DHT11 sensor on a selected UNBdev.board pin terminal.
     *
     * Create it with `createDHT11Sensor`. Readings are taken at most once per
     * second; asking for temperature and humidity in the same second uses
     * the same reading.
     */
    export class DHT11Sensor {
        private pin: DigitalPin
        private temperatureC = NaN
        private humidityPercent = NaN
        private error = Problem.None
        private lastAttemptMs = -1
        private busy = false

        constructor(terminal: Terminal) {
            this.pin = pinFor(terminal)
        }

        /** Read the temperature. NaN when the newest reading failed. */
        //% blockId=unbdev_dht11_temperature
        //% block="$this temperature in $unit"
        //% this.shadow=variables_get this.defl=dht11Sensor
        //% group="Read"
        //% weight=90
        //% help=github:unbdev-dht11/docs/reference/dht11/temperature
        temperature(unit: TemperatureUnit): number {
            this.update()
            if (unit == TemperatureUnit.Fahrenheit) return toFahrenheit(this.temperatureC)
            return this.temperatureC
        }

        /** Read the relative humidity in percent. NaN when the newest reading failed. */
        //% blockId=unbdev_dht11_humidity
        //% block="$this humidity (\\%)"
        //% this.shadow=variables_get this.defl=dht11Sensor
        //% group="Read"
        //% weight=85
        //% help=github:unbdev-dht11/docs/reference/dht11/humidity
        humidity(): number {
            this.update()
            return this.humidityPercent
        }

        /** The problem with the newest reading, or none. */
        //% blockId=unbdev_dht11_last_problem
        //% block="$this last problem"
        //% this.shadow=variables_get this.defl=dht11Sensor
        //% group="Check"
        //% weight=40
        //% help=github:unbdev-dht11/docs/reference/dht11/last-problem
        lastProblem(): Problem {
            return this.error
        }

        // Take a new reading unless one was attempted less than
        // MIN_INTERVAL_MS ago. A second fiber that asks while a reading is in
        // progress waits for it instead of starting another.
        private update(): void {
            while (this.busy) basic.pause(5)
            const now = input.runningTime()
            if (this.lastAttemptMs >= 0 && now - this.lastAttemptMs < MIN_INTERVAL_MS) return
            this.busy = true
            if (now < POWER_UP_MS) basic.pause(POWER_UP_MS - now)
            this.lastAttemptMs = input.runningTime()
            this.error = this.read()
            if (this.error != Problem.None) {
                this.temperatureC = NaN
                this.humidityPercent = NaN
            }
            this.busy = false
        }

        private read(): Problem {
            const pin = this.pin
            const highUs: number[] = []

            // Start signal: hold the line low, then release it to the pull-up.
            pins.digitalWritePin(pin, 0)
            basic.pause(START_SIGNAL_MS)
            pins.setPull(pin, PinPullMode.PullUp)
            pins.digitalReadPin(pin)

            // Response: the sensor pulls low for 80 us, then high for 80 us,
            // then low again to start the first bit.
            if (!waitForLevel(pin, 0, RESPONSE_TIMEOUT_US)) return Problem.NotFound
            if (!waitForLevel(pin, 1, RESPONSE_TIMEOUT_US)) return Problem.NotFound
            if (!waitForLevel(pin, 0, RESPONSE_TIMEOUT_US)) return Problem.NotAnswering

            // 40 bits: time each high pulse.
            for (let i = 0; i < BITS; i++) {
                if (!waitForLevel(pin, 1, BIT_TIMEOUT_US)) return Problem.NotAnswering
                const start = control.micros()
                if (!waitForLevel(pin, 0, BIT_TIMEOUT_US)) return Problem.NotAnswering
                highUs.push(control.micros() - start)
            }

            const bytes = bytesFromPulses(highUs)
            const error = problemForBytes(bytes)
            if (error != Problem.None) return error
            this.humidityPercent = humidityFromBytes(bytes)
            this.temperatureC = temperatureFromBytes(bytes)
            return Problem.None
        }
    }

    /** Create a DHT11 temperature and humidity sensor on a UNBdev.board pin terminal. */
    //% blockId=unbdev_dht11_create
    //% block="UNBdev.board DHT11 temperature & humidity sensor on $terminal"
    //% terminal.defl=UNBdevDHT11.Terminal.P8
    //% blockSetVariable="dht11Sensor"
    //% group="Read"
    //% weight=100
    //% help=github:unbdev-dht11/docs/reference/dht11/create
    export function createDHT11Sensor(terminal: Terminal): DHT11Sensor {
        return new DHT11Sensor(terminal)
    }
}
