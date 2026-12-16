# Humidity

Read the relative humidity from the DHT11.

```sig
UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8).humidity()
```

## Returns

* The relative humidity in percent, or **NaN** when the newest reading
  failed. Check **last problem** after a NaN.

## Usage notes

* **Relative humidity** is how much water vapour the air holds compared with
  the most it could hold at that temperature. Indoor air is usually 30 to
  60 %.
* The DHT11 measures 20 to 90 % to about ±5 %.
* Breathe gently on the sensor to see the humidity rise.
* Asking again within a second returns the same reading.

## Example

```blocks
let dht11Sensor = UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8)
basic.forever(function () {
    led.plotBarGraph(dht11Sensor.humidity(), 100)
    basic.pause(2000)
})
```

## See also

**temperature**, **last problem**

```package
unbdev-dht11=github:UNB-ECE/pxt-unbdev-dht11
```
