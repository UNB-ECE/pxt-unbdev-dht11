# DHT11 temperature and humidity sensor

The DHT11 is a small blue sensor that measures **air temperature** and
**relative humidity** (how much water vapour is in the air). This extension
is for the common **3-pin module**: the blue sensor on a small board with
pins marked **S** (or **DATA**), **+** (VCC) and **-** (GND).

| Measurement | Range | Accuracy (datasheet) |
|---|---|---|
| Temperature | 0 to 50 °C | about ±2 °C |
| Humidity | 20 to 90 % | about ±5 % |

The DHT11 can be read **at most once per second**. It sends its reading as
pulses on a single wire, which the extension times on the micro:bit; it does
not use a Click socket or the board controller. Importing the extension does
not affect a program that does not use the DHT11 blocks.

## Connect the sensor

Use the screw terminals (or the matching gator-clip pads), labelled **GND,
P0, P1, P2, P8, 3.3V**:

| Module pin | Connects to | Pin |
|---|---|---|
| **S** / **DATA** | **P8** terminal | P8 |
| **+** / **VCC** | **3.3V** terminal | |
| **-** / **GND** | **GND** terminal | |

* Power the module from **3.3V**, not **+5V**, so its data line never goes
  above the micro:bit pin's 3.3 V rating.
* **P8** is the default. It is a digital-only pin, which is all the DHT11
  needs, so P0, P1 and P2 stay free for analog sensors. **P0**, **P1** and
  **P2** also work.
* The 3-pin modules already have the pull-up resistor the data line needs.
  A bare 4-pin DHT11 (no small board) needs a **10 kΩ** resistor from DATA to
  3.3V.

## Blocks

Open the **UNBdev.board DHT11** category and place the create block in **on
start**:

* **UNBdev.board DHT11 temperature & humidity sensor on P8/P0/P1/P2** — creates an instance and a variable
  called **dht11Sensor**.
* **temperature in °C / °F** — the air temperature.
* **humidity (%)** — the relative humidity.
* **last problem** — **no problem**, **sensor not found**, **sensor not answering**, or **bad reading**: the problem with the newest reading.
* **problem** — a problem value (such as **no problem**) to compare with **last problem**.

A weather station that shows the temperature and humidity:

```blocks
let dht11Sensor = UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
basic.forever(function () {
    basic.showString("T" + dht11Sensor.temperature(UNBdevDHT11.TemperatureUnit.Celsius))
    basic.showString("H" + dht11Sensor.humidity())
    basic.pause(2000)
})
```

## Readings

* A reading takes about 25 ms: a 20 ms start signal, then about 5 ms of data.
* Asking again within **1 second** returns the same reading, so asking for
  temperature and then humidity uses one reading.
* The first reading waits until the board has been on for 1 second, because
  the sensor needs that long to start up.
* The DHT11 reports whole degrees and whole percent on most modules; newer
  parts also report tenths of a degree.

## Problems

When the newest reading fails, **temperature** and **humidity** return
**NaN** ("not a number") and **last problem** says why:

| Last problem | Meaning | Check |
|---|---|---|
| **no problem** | The reading is good. | |
| **sensor not found** | The sensor did not answer the start signal. | **S** is on the chosen terminal, **+** on **3.3V**, **-** on **GND**. |
| **sensor not answering** | The sensor stopped part-way through. | A loose wire, or a long cable. |
| **bad reading** | The checksum did not match, or the values are impossible. | Usually a one-off glitch; the next reading a second later is normally fine. |

To skip failed readings, check **last problem** before using the values:

```blocks
let dht11Sensor = UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
basic.forever(function () {
    let temperature = dht11Sensor.temperature(UNBdevDHT11.TemperatureUnit.Celsius)
    if (dht11Sensor.lastProblem() == UNBdevDHT11.Problem.None) {
        basic.showNumber(temperature)
    } else {
        basic.showIcon(IconNames.No)
    }
    basic.pause(2000)
})
```

## Example: comfort monitor

Send both values to the Data Viewer every two seconds and show a happy face
when the room is comfortable (20 to 24 °C and 30 to 60 % humidity).

```typescript
let dht11Sensor = UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
basic.forever(function () {
    let t = dht11Sensor.temperature(UNBdevDHT11.TemperatureUnit.Celsius)
    let h = dht11Sensor.humidity()
    if (dht11Sensor.lastProblem() == UNBdevDHT11.Problem.None) {
        serial.writeValue("temperature", t)
        serial.writeValue("humidity", h)
        if (t >= 20 && t <= 24 && h >= 30 && h <= 60) {
            basic.showIcon(IconNames.Happy)
        } else {
            basic.showIcon(IconNames.Sad)
        }
    }
    basic.pause(2000)
})
```

## How a reading works

1. The micro:bit pulls the data line **low for 20 ms**, then lets it go.
2. The DHT11 answers with an 80 µs low and an 80 µs high.
3. It then sends **40 bits**. Each bit is a 50 µs low followed by a high
   pulse: about **27 µs** means **0**, about **70 µs** means **1**. The
   extension times each high pulse and treats anything over **48 µs** as 1.
4. The 40 bits are five bytes: humidity, humidity tenths, temperature,
   temperature tenths, and a checksum (the low 8 bits of the sum of the other
   four). A reading whose checksum does not match is rejected.

## Troubleshooting

| Symptom | Check |
|---|---|
| Always **sensor not found** | Wiring and power; that the pin in the create block matches the terminal. |
| Often **bad reading** or **sensor not answering** | A loose wire; keep the cable under about 1 m; avoid running music on the same pin. |
| Temperature a few degrees high | The DHT11 is only ±2 °C, and heat from the board or your hand reaches it. Keep it away from the board and wait a minute. |
| NaN on the screen | The newest reading failed; see **last problem**. |

## Provenance

Written for UNB-ECE. The wiring follows the UNB Dev Board Student Guide: the
3.3V terminal supplies up to 1 A, each GPIO pin 15 mA, and P8 is digital
only. The protocol timing comes from the DHT11 datasheet. The extension adds:

* timed reading of the single-wire protocol with timeouts, so a missing
  sensor cannot hang the program;
* checksum and range checks, with a problem code for each kind of failure;
* the one-second rate limit and power-up wait handled for the student.

## Verification status

The block and TypeScript APIs compile against the micro:bit MakeCode target
(v9 and the v8 b.Board editor) with `unbdev-board` v0.3.0, which limits
projects to micro:bit V2. `pxt test` compiles the pure routing, bit decoding,
checksum, and value tests in `test.ts`, and `scripts/run-asserts.cjs`
executes their assertions in Node; CI runs both. Physical behavior remains
**pending**: the bit timing in particular depends on how fast the micro:bit
reads the pin, and must be confirmed on hardware:

* readings on P8, P0, P1 and P2 compared with a reference thermometer and
  hygrometer;
* how often readings fail (**sensor not answering** / **bad reading**) over 10 minutes of
  continuous use, with and without the LED display and music in use;
* **sensor not found** with the sensor unplugged, without the program hanging;
* the board revision, module type (3-pin or 4-pin), and micro:bit version
  used.

Until that record exists, treat the examples as API documentation, not a
hardware validation claim.
