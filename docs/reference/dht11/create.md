# Create a temperature and humidity sensor

Create a DHT11 temperature and humidity sensor on a UNBdev.board pin
terminal.

```sig
UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
```

The block makes a variable called **dht11Sensor** that holds the sensor. All the
other DHT11 blocks use that variable.

## Parameters

* **terminal**: the terminal the module's **S** / **DATA** pin is connected
  to: **P8** (the default), **P0**, **P1**, or **P2**.

## Returns

* A DHT11 sensor.

## Wiring

| Module pin | UNBdev.board terminal |
|---|---|
| **S** / **DATA** | **P8** (or the terminal chosen in the block) |
| **+** / **VCC** | **3.3V** |
| **-** / **GND** | **GND** |

* Power the module from **3.3V**, not **+5V**.
* **P8** is digital-only, which is all the DHT11 needs, so P0, P1 and P2 stay
  free for analog sensors.
* A bare 4-pin DHT11 needs a **10 kΩ** resistor from DATA to 3.3V; the 3-pin
  modules already have one.

## Put it in on start

Place this block in **on start**, before anything else uses **dht11Sensor**.

## Example

```blocks
let dht11Sensor = UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
basic.forever(function () {
    basic.showNumber(dht11Sensor.temperature(UNBdevDHT11.TemperatureUnit.Celsius))
    basic.pause(2000)
})
```

## See also

**temperature**, **humidity**, **last problem**

```package
unbdev-dht11=github:UNB-ECE/pxt-unbdev-dht11
```
