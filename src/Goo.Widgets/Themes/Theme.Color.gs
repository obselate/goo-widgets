package Goo.Widgets

import Goo
import Goo.Widgets.Colors
import System

internal data partial struct WidgetTheme {
    internal func ToneColor(tone Tone) Color -> switch tone {
        case Tone.Info: InfoColor
        case Tone.Success: SuccessColor
        case Tone.Warning: WarningColor
        case Tone.Danger: DangerColor
        default: TextColor
    }

    internal func ToneFill(tone Tone) Color -> switch tone {
        case Tone.Info: InfoFillColor
        case Tone.Success: SuccessFillColor
        case Tone.Warning: WarningFillColor
        case Tone.Danger: DangerQuietColor
        default: PanelColor
    }

    internal func WithHighContrast() WidgetTheme {
        var surface = CanvasColor
        for color in []Color{PanelColor, RaisedColor, OverlayColor, FieldColor, HoverColor, PressedColor, SunkenColor, ActiveColor, InfoFillColor, SuccessFillColor, WarningFillColor, DangerQuietColor} {
            if color.A == 1.0F && Contrast(TextColor, color) < Contrast(TextColor, surface) {
                surface = color
            }
        }
        let accent = Legible(AccentColor, TextColor, surface, 7.0)
        return this with{
            HighContrast = true,
            BorderColor = TextColor,
            InputBorderColor = TextColor,
            StrongBorderColor = TextColor,
            MutedTextColor = TextColor,
            FaintTextColor = TextColor,
            SubtleTextColor = TextColor,
            DisabledTextColor = TextColor,
            DisabledOpacity = 1.0,
            AccentColor = accent,
            AccentHoverColor = Legible(AccentHoverColor, TextColor, surface, 7.0),
            AccentPressedColor = Legible(AccentPressedColor, TextColor, surface, 7.0),
            OnAccentColor = Legible(OnAccentColor, CanvasColor, accent, 7.0),
            InfoColor = Legible(InfoColor, TextColor, surface, 7.0),
            SuccessColor = Legible(SuccessColor, TextColor, surface, 7.0),
            WarningColor = Legible(WarningColor, TextColor, surface, 7.0),
            DangerColor = Legible(DangerColor, TextColor, surface, 7.0),
            DangerFillColor = Legible(DangerFillColor, TextColor, surface, 7.0),
            DangerHoverColor = Legible(DangerHoverColor, TextColor, surface, 7.0),
            LinkColor = Legible(LinkColor, TextColor, surface, 7.0),
            FocusColor = Legible(FocusColor, TextColor, surface, 3.0),
            BorderWidth = Math.Max(2.0, BorderWidth),
        }
    }

    internal func Contrast(first Color, second Color) float64 {
        let x = WidgetTheme.Luminance(first.R, first.G, first.B) + 0.05
        let y = WidgetTheme.Luminance(second.R, second.G, second.B) + 0.05
        return Math.Max(x, y) / Math.Min(x, y)
    }

    internal func Mix(color Color, target Color, amount float32) Color -> Color.FromNormalized(
        color.R + (target.R - color.R) * amount,
        color.G + (target.G - color.G) * amount,
        color.B + (target.B - color.B) * amount,
        color.A
    )

    internal func Legible(color Color, target Color, other Color, ratio float64) Color {
        for percent in 0 ... 101 {
            let value = Mix(color, target, float32(percent) / 100.0F)
            if Contrast(value, other) >= ratio {
                return value
            }
        }
        return target
    }

    internal prop FrameTheme SystemTheme {
        get -> WidgetTheme.Luminance(TextColor.R, TextColor.G, TextColor.B) > WidgetTheme.Luminance(CanvasColor.R, CanvasColor.G, CanvasColor.B)
            ? SystemTheme.Dark : SystemTheme.Light
    }

    shared {
        internal func Luminance(red float64, green float64, blue float64) float64 ->
            0.2126 * LinearSrgb(red) + 0.7152 * LinearSrgb(green) + 0.0722 * LinearSrgb(blue)
    }
}
