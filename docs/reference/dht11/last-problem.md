# Last problem

Find out whether the newest DHT11 reading worked.

```sig
UNBdevDHT11.createDHT11Sensor(UNBdevDHT11.Terminal.P8).lastProblem()
```

## Returns

* **no problem**: the reading is good.
* **sensor not found**: the sensor did not answer. Check the wiring and power.
* **sensor not answering**: the sensor stopped part-way through. Check for a loose wire.
* **bad reading**: the checksum did not match or the values are
  impossible. Usually a one-off glitch.

## Usage notes

When the newest reading fails, **temperature** and **humidity** return
**NaN**. Check **last problem** before using the values. This block does not
take a new reading; it reports on the last one.

## Example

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

## See also

**problem**, **temperature**, **humidity**

```package
unbdev-dht11=github:UNB-ECE/pxt-unbdev-dht11
```
