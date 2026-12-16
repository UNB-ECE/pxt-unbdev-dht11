# pxt-unbdev-dht11

Independently importable Microsoft MakeCode extension for the DHT11
temperature and humidity sensor on UNBdev.board. The module's **S** / **DATA**
pin connects to the **P8** (default), **P0**, **P1**, or **P2** pin terminal.

This is a sensor extension, separate from the base
[`pxt-unbdev-board`](https://github.com/UNB-ECE/pxt-unbdev-board) extension.
Like the other UNBdev.board sensor extensions it depends on the board
package, so importing it also installs that package and the project is
micro:bit V2 only. The sensor is read by timing its single-wire protocol on
the micro:bit pin, not through the routed controller transport.

## Import

Add `https://github.com/UNB-ECE/pxt-unbdev-dht11` in the MakeCode Extensions
dialog. The package declares:

```json
"unbdev-board": "github:unb-ece/pxt-unbdev-board#v0.3.0"
```

## Blocks

After import, the **UNBdev.board DHT11** category provides:

* **UNBdev.board DHT11 temperature & humidity sensor on P8/P0/P1/P2** — create an instance and a variable
  called **dht11Sensor**.
* **temperature in °C / °F** and **humidity (%)** — the newest reading, or
  NaN when it failed.
* **last problem** — **no problem**, **sensor not found**, **sensor not answering**, or **bad reading**.
* **problem** — a problem value (such as **no problem**) to compare with **last problem**.

A typical program:

```blocks
let dht11Sensor = UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
basic.forever(function () {
    serial.writeValue("temperature", dht11Sensor.temperature(UNBdevDHT11.TemperatureUnit.Celsius))
    serial.writeValue("humidity", dht11Sensor.humidity())
    basic.pause(2000)
})
```

```package
unbdev-dht11=github:UNB-ECE/pxt-unbdev-dht11
```

## Hardware

* A 3-pin DHT11 module (**S**, **+**, **-**); a bare 4-pin DHT11 also needs a
  10 kΩ pull-up from DATA to 3.3V
* **S** to the **P8** terminal (default), **+** to **3.3V**, **-** to **GND**
* Read at most once per second; the extension enforces this.

See [the DHT11 guide](docs/dht11.md) for wiring, errors, how a reading works,
an example, troubleshooting, and the physical verification list.

## Development

```sh
npm install
npx pxt target microbit
npx pxt install
npx pxt test             # build and compile test.ts
npm run asserts          # run the test.ts assertions in Node
```

## Verification status

The extension and its routing, bit-decoding, checksum, and value tests compile
with `pxt test`. That only type-checks `test.ts`, so `npm run asserts` (also
run in CI) executes its assertions in Node. Physical behavior remains
pending, in particular the bit timing on real hardware:

* readings on P8, P0, P1 and P2 against a reference thermometer and
  hygrometer;
* the failure rate over 10 minutes of continuous reading;
* **sensor not found** with the sensor unplugged, without the program hanging.

Treat the examples as API documentation, not a hardware validation claim.

## License

MIT
