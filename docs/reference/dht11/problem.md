# Problem

A problem value, to compare with **last problem**.

```sig
UNBdevDHT11.problem(UNBdevDHT11.Problem.None)
```

## Parameters

* **value**: one of **no problem**, **sensor not found**, **sensor not answering**, **bad reading**.

## Returns

* The chosen problem. Put it in a **=** compare block with **last problem**
  to check whether the sensor had that problem.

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

**last problem**

```package
unbdev-dht11=github:UNB-ECE/pxt-unbdev-dht11
```
