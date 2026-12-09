package Goo.Widgets

import Goo
import System

internal sealed class ColorWheelSource : IDisposable {
    private let resolution int32
    private let hues[]float64
    private let radii[]float64
    private let pixels[]uint8
    private let dynamicSource DynamicImageSource = DynamicImageSource()
    private var currentMode ColorMode
    private var currentTone float64 = -1.0
    private var hasFrame bool
    private var disposed bool

    internal init(resolution int32) {
        if resolution < 16 || resolution > 2048 {
            throw ArgumentOutOfRangeException("resolution")
        }
        this.resolution = resolution
        let count = resolution * resolution
        hues = [count]float64
        radii = [count]float64
        pixels = [count * 4]uint8
        for y in 0 ... resolution {
            for x in 0 ... resolution {
                let dx = 2.0 * (float64(x) + 0.5) / float64(resolution) - 1.0
                let dy = 2.0 * (float64(y) + 0.5) / float64(resolution) - 1.0
                let index = y * resolution + x
                radii[index] = Math.Sqrt(dx * dx + dy * dy)
                hues[index] = ColorMathHelpers.WrapHue(Math.Atan2(dy, dx) * 180.0 / Math.PI)
            }
        }
    }

    internal prop Source DynamicImageSource {
        get -> dynamicSource
    }
    internal prop Resolution int32 {
        get -> resolution
    }

    internal func Update(mode ColorMode, tone float64) {
        if disposed {
            return
        }
        if !Double.IsFinite(tone) {
            throw ArgumentOutOfRangeException("tone")
        }
        let clampedTone = Math.Clamp(tone, 0.0, 1.0)
        if hasFrame && currentMode == mode && Math.Abs(currentTone - clampedTone) <= 0.000001 {
            return
        }
        for pixel in 0 ... radii.Length {
            let radius = radii[pixel]
            let alpha = Math.Clamp((1.0 - radius) * float64(resolution) / 2.0 + 0.5, 0.0, 1.0)
            if alpha == 0.0 {
                continue
            }
            let color = Sample(mode, hues[pixel], Math.Min(radius, 1.0), clampedTone)
            let index = pixel * 4
            pixels[index] = uint8(Math.Round(float64(color.R) * alpha))
            pixels[index + 1] = uint8(Math.Round(float64(color.G) * alpha))
            pixels[index + 2] = uint8(Math.Round(float64(color.B) * alpha))
            pixels[index + 3] = uint8(Math.Round(255.0 * alpha))
        }
        dynamicSource.Publish(resolution, resolution, ReadOnlySpan[uint8](pixels))
        currentMode = mode
        currentTone = clampedTone
        hasFrame = true
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        hasFrame = false
        dynamicSource.Dispose()
    }

    shared {
        internal func Sample(
            mode ColorMode,
            hue float64,
            radius float64,
            tone float64,
            alpha uint8 = uint8(255)
        ) Color {
            let normalizedHue = ColorMathHelpers.WrapHue(hue)
            let normalizedRadius = Math.Clamp(radius, 0.0, 1.0)
            let normalizedTone = Math.Clamp(tone, 0.0, 1.0)
            if mode == ColorMode.Hsl {
                return HslColor{Hue: normalizedHue, Saturation: normalizedRadius, Lightness: normalizedTone}.ToColor(
                    alpha
                )
            }
            if mode == ColorMode.Hsv {
                return HsvColor{Hue: normalizedHue, Saturation: normalizedRadius, Value: normalizedTone}.ToColor(alpha)
            }
            let chroma = normalizedRadius * OklchColor.MaxChroma(normalizedTone, normalizedHue)
            return OklchColor{Lightness: normalizedTone, Chroma: chroma, Hue: normalizedHue}.ToColor(alpha)
        }
    }
}
