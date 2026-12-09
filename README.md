# Goo Widgets

![Goo Widgets gallery](docs/assets/goo-widgets-gallery.png)

Composable desktop UI widgets for [Goo](https://github.com/obselate/goo) across G#, C#, F#, and VB.NET.

## Install

Goo Widgets `0.24.0` requires Goo `0.33.0`, targets `net10.0` and `net11.0`, and builds with `Gsharp.NET.Sdk/0.6.23`.

```sh
dotnet add YourApp.gsproj package Goo.Widgets --version 0.24.0
```

## Use

All 56 widgets live in `Goo.Widgets` as drop-in `data struct` descriptors with implicit conversion to `Goo.Blob` and `Build()` for explicit callers. Widgets inherit `Goo.Theme` automatically and fall back to a built-in theme when unthemed.

```gsharp
import Goo
import Goo.Widgets

let content = Card{
    Title: "Release",
    Content: Column{
        Gap: 10.0,
        ActionButton{Content: "Deploy", Variant: ButtonVariant.Primary, OnClick: () -> Deploy()},
        ProgressBar{Value: 0.6, Tone: Tone.Info},
    },
}
```

## Build and Test

```sh
dotnet build Goo.Widgets.slnx -c Release
dotnet test Goo.Widgets.slnx -c Release --no-build
dotnet pack src/Goo.Widgets/Goo.Widgets.gsproj -c Release --no-build
```

## Links

- [Usage guide](https://github.com/obselate/goo-widgets/blob/main/docs/usage.md)
- [Quick start](https://github.com/obselate/goo-widgets/tree/main/samples/Goo.Widgets.QuickStart)
- [Widget gallery](https://github.com/obselate/goo-widgets/tree/main/samples/Goo.Widgets.Gallery)
- [Release process](https://github.com/obselate/goo-widgets/blob/main/.github/RELEASING.md)
- [Goo documentation](https://github.com/obselate/goo/tree/main/docs)
