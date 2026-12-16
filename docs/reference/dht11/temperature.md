# Temperature

Read the air temperature from the DHT11.

```sig
UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8).temperature(UNBdevDHT11.TemperatureUnit.Celsius)
```

## Parameters

* **unit**: **°C** or **°F**.

## Returns

* The temperature in the chosen unit, or **NaN** when the newest reading
  failed. Check **last problem** after a NaN.

## Usage notes

* The DHT11 measures 0 to 50 °C to about ±2 °C. Most modules report whole
  degrees.
* The sensor can be read at most once per second. Asking again within a
  second returns the same reading, so **temperature** and **humidity** used
  together share one reading.
* Heat from the board or your hand reaches the sensor. Keep it a little away
  from the board and give it a minute to settle.

## Example

```blocks
let dht11Sensor = UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
basic.forever(function () {
    serial.writeValue("temperature", dht11Sensor.temperature(UNBdevDHT11.TemperatureUnit.Celsius))
    basic.pause(2000)
})
```

## See also

**humidity**, **last problem**

```package
unbdev-dht11=github:UNB-ECE/pxt-unbdev-dht11
```
