// Compile-time and pure tests for the DHT11 extension. Talking to the sensor
// requires the physical module, so only the pin routing, bit decoding,
// checksum, value decoding, and validity checks are covered here. `pxt test`
// compiles this file but does not execute it; `node scripts/run-asserts.cjs`
// runs the assertions (CI does both).

control.assert(UNBdevDHT11.pinFor(UNBdevDHT11.Terminal.P0) == DigitalPin.P0, "DHT11 P0 route")
control.assert(UNBdevDHT11.pinFor(UNBdevDHT11.Terminal.P1) == DigitalPin.P1, "DHT11 P1 route")
control.assert(UNBdevDHT11.pinFor(UNBdevDHT11.Terminal.P2) == DigitalPin.P2, "DHT11 P2 route")
control.assert(UNBdevDHT11.pinFor(UNBdevDHT11.Terminal.P8) == DigitalPin.P8, "DHT11 P8 route")

// Build the 40 high-pulse lengths a sensor would send for five bytes,
// using `zero` and `one` microseconds for the two kinds of bit.
function pulsesFor(bytes: number[], zero: number, one: number): number[] {
    const pulses: number[] = []
    for (const value of bytes) {
        for (let bit = 7; bit >= 0; bit--) {
            pulses.push((value >> bit) & 1 ? one : zero)
        }
    }
    return pulses
}

function sameBytes(a: number[], b: number[]): boolean {
    if (a.length != b.length) return false
    for (let i = 0; i < a.length; i++) {
        if (a[i] != b[i]) return false
    }
    return true
}

// 55 % humidity, 23 °C: checksum 55 + 0 + 23 + 0 = 78.
const ROOM = [55, 0, 23, 0, 78]
control.assert(sameBytes(UNBdevDHT11.bytesFromPulses(pulsesFor(ROOM, 27, 70)), ROOM),
    "DHT11 decodes nominal pulses")
// Interrupt delays stretch or shorten pulses; the 48 us split still holds.
control.assert(sameBytes(UNBdevDHT11.bytesFromPulses(pulsesFor(ROOM, 40, 56)), ROOM),
    "DHT11 decodes stretched pulses")
const T1 = UNBdevDHT11.ONE_THRESHOLD_US
control.assert(sameBytes(UNBdevDHT11.bytesFromPulses(pulsesFor([255, 0, 0, 0, 0], T1, T1 + 1)), [255, 0, 0, 0, 0]),
    "DHT11 threshold: equal is 0, above is 1")
control.assert(UNBdevDHT11.bytesFromPulses([27, 70]).length == 0, "DHT11 rejects a short pulse list")

// Checksum: the low 8 bits of the sum.
control.assert(UNBdevDHT11.checksumOk(ROOM), "DHT11 checksum ok")
control.assert(!UNBdevDHT11.checksumOk([55, 0, 23, 0, 79]), "DHT11 checksum wrong")
control.assert(UNBdevDHT11.checksumOk([200, 0, 60, 0, 4]), "DHT11 checksum wraps at 256")
control.assert(!UNBdevDHT11.checksumOk([1, 2, 3]), "DHT11 checksum needs five bytes")

// Values.
control.assert(UNBdevDHT11.humidityFromBytes(ROOM) == 55, "DHT11 humidity")
control.assert(UNBdevDHT11.temperatureFromBytes(ROOM) == 23, "DHT11 temperature")
control.assert(UNBdevDHT11.temperatureFromBytes([40, 0, 21, 7, 68]) == 21.7, "DHT11 temperature tenths")
control.assert(UNBdevDHT11.temperatureFromBytes([40, 0, 5, 0x83, 0]) == -5.3, "DHT11 below zero")
control.assert(UNBdevDHT11.toFahrenheit(0) == 32, "DHT11 0 C is 32 F")
control.assert(UNBdevDHT11.toFahrenheit(25) == 77, "DHT11 25 C is 77 F")
control.assert(UNBdevDHT11.toFahrenheit(-10) == 14, "DHT11 -10 C is 14 F")

// Validity.
control.assert(UNBdevDHT11.problemForBytes(ROOM) == UNBdevDHT11.Problem.None, "DHT11 room reading valid")
control.assert(UNBdevDHT11.problemForBytes([55, 0, 23, 0, 77]) == UNBdevDHT11.Problem.BadReading, "DHT11 bad checksum invalid")
control.assert(UNBdevDHT11.problemForBytes([0, 0, 0, 0, 0]) == UNBdevDHT11.Problem.BadReading, "DHT11 all zero invalid")
control.assert(UNBdevDHT11.problemForBytes([101, 0, 20, 0, 121]) == UNBdevDHT11.Problem.BadReading, "DHT11 humidity over 100 invalid")
control.assert(UNBdevDHT11.problemForBytes([50, 0, 61, 0, 111]) == UNBdevDHT11.Problem.BadReading, "DHT11 temperature over 60 invalid")
control.assert(UNBdevDHT11.problemForBytes([50, 0, 60, 0, 110]) == UNBdevDHT11.Problem.None, "DHT11 60 C valid")
control.assert(UNBdevDHT11.problemForBytes([]) == UNBdevDHT11.Problem.BadReading, "DHT11 no bytes invalid")

// Compile the public API without performing hardware I/O.
if (false) {
    const dht11Sensor = UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
    const c = dht11Sensor.temperature(UNBdevDHT11.TemperatureUnit.Celsius)
    const f = dht11Sensor.temperature(UNBdevDHT11.TemperatureUnit.Fahrenheit)
    const h = dht11Sensor.humidity()
    if (dht11Sensor.lastProblem() != UNBdevDHT11.Problem.None) basic.showIcon(IconNames.No)
    basic.showNumber(c + f + h)
}
