# Last error

Find out whether the newest DHT11 reading worked.

```sig
UNBdevDHT11.createDHT11(UNBdevDHT11.Terminal.P8).lastError()
```

## Returns

* **none**: the reading is good.
* **not present**: the sensor did not answer. Check the wiring and power.
* **timeout**: the sensor stopped part-way through. Check for a loose wire.
* **invalid data**: the checksum did not match or the values are
  impossible. Usually a one-off glitch.

## Usage notes

When the newest reading fails, **temperature** and **humidity** return
**NaN**. Check **last error** before using the values. This block does not
take a new reading; it reports on the last one.

## Example

```blocks
let dht11 = UNBdevDHT11.createDHT11(UNBdevDHT11.Terminal.P8)
basic.forever(function () {
    let temperature = dht11.temperature(UNBdevDHT11.TemperatureUnit.Celsius)
    if (dht11.lastError() == UNBdevDHT11.ErrorCode.None) {
        basic.showNumber(temperature)
    } else {
        basic.showIcon(IconNames.No)
    }
    basic.pause(2000)
})
```

## See also

**temperature**, **humidity**

```package
unbdev-dht11=github:UNB-ECE/pxt-unbdev-dht11
```
