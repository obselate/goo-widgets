package Goo.Widgets.Markdown

import Goo
import System

internal data struct MarkdownTheme {
    var FontSize float64 = 14.0
    var FontFamily string = ""
    var MonoFontFamily string = "monospace"
    var LineHeight float64 = 1.4
    var Spacing float64 = 4.0
    var ControlPadding float64 = 12.0
    var ControlGap float64 = 8.0
    var TextColor Color = Color.Parse("#17181c")
    var MutedTextColor Color = Color.Parse("#4b4e57")
    var LinkColor Color = Color.Parse("#2456c4")
    var FieldColor Color = Color.Parse("#ffffff")
    var PanelColor Color = Color.Parse("#fafaf9")
    var BorderColor Color = Color.Parse("#cbcbc6")
    var AccentColor Color = Color.Parse("#2f67e0")
    var SunkenColor Color = Color.Parse("#ebebe7")
    var FocusColor Color = Color.Parse("#2456c4")
    var WarningColor Color = Color.Parse("#8a5a00")
    var SuccessColor Color = Color.Parse("#21703f")
    var FocusRingWidth float64 = 2.0
    var FocusRingOffset float64 = 2.0
    var ControlRadius float64? = 6.0
    var BorderWidth float64 = 1.0
    var ReducedMotion bool

    internal prop FocusStyle Style {
        get -> Style{
            OutlineColor: FocusColor,
            OutlineWidth: Math.Max(1.0, FocusRingWidth),
            OutlineOffset: FocusRingOffset,
        }
    }

    internal prop Scrollbar Scrollbar {
        get -> Goo.Scrollbar{
            Thickness: 6.0,
            HitThickness: 12.0,
            Inset: 2.0,
            MinThumbLength: 24.0,
            HideDelayMs: 1000.0,
            FadeMs: ReducedMotion ? 0.0 : 250.0,
            ReserveSpace: false,
            Track: Container{ BackgroundColor: Color.Transparent },
            Thumb: Container{
                BackgroundColor: MutedTextColor.WithAlpha(0.5),
                BorderRadius: 3.0,
                HoverStyle: Style{ BackgroundColor: AccentColor },
                ActiveStyle: Style{ BackgroundColor: AccentColor },
            },
        }
    }

    internal func Text(english string) string -> english

    shared {
        private func luminance(c Color) float64 ->
            0.2126 * float64(c.R) + 0.7152 * float64(c.G) + 0.0722 * float64(c.B)

        internal func Read() MarkdownTheme {
            guard let t = Goo.Theme.Read() else { return MarkdownTheme{} }
            let hasBg = t.TryGetBackgroundColor(out var bg)
            let hasFg = t.TryGetTextColor(out var fg)
            let isDark = if let ft = t.FrameTheme {
                ft == SystemTheme.Dark
            } else if hasBg && hasFg {
                luminance(fg) > luminance(bg)
            } else {
                false
            }
            var value = isDark ? MarkdownTheme{
                TextColor: Color.Parse("#f9f9fa"),
                MutedTextColor: Color.Parse("#bfc4cd"),
                LinkColor: Color.Parse("#9cbdff"),
                FieldColor: Color.Parse("#040506"),
                PanelColor: Color.Parse("#16181e"),
                BorderColor: Color.Parse("#3d424d"),
                AccentColor: Color.Parse("#2f67e0"),
                SunkenColor: Color.Parse("#1e2026"),
                FocusColor: Color.Parse("#89afff"),
                WarningColor: Color.Parse("#f2c16e"),
                SuccessColor: Color.Parse("#77d79c"),
                LineHeight: 1.43,
            } : MarkdownTheme{}
            if hasFg { value.TextColor = fg }
            if t.TryGetColor("text", out var cText) { value.TextColor = cText }
            if t.TryGetColor("muted-text", out var cMuted) { value.MutedTextColor = cMuted }
            if t.TryGetColor("link", out var cLink) { value.LinkColor = cLink }
            if t.TryGetColor("field", out var cField) { value.FieldColor = cField }
            if t.TryGetColor("panel", out var cPanel) { value.PanelColor = cPanel }
            if t.TryGetColor("border", out var cBorder) { value.BorderColor = cBorder }
            if t.TryGetColor("accent", out var cAccent) { value.AccentColor = cAccent }
            if t.TryGetColor("sunken", out var cSunken) { value.SunkenColor = cSunken }
            if t.TryGetColor("focus", out var cFocus) { value.FocusColor = cFocus }
            if t.TryGetColor("warning", out var cWarning) { value.WarningColor = cWarning }
            if t.TryGetColor("success", out var cSuccess) { value.SuccessColor = cSuccess }
            if t.TryGetMetric("font-size", out var fs) { value.FontSize = fs }
            if t.TryGetMetric("line-height", out var lh) { value.LineHeight = lh }
            if t.TryGetMetric("spacing", out var sp) { value.Spacing = sp }
            if t.TryGetMetric("control-padding", out var cp) { value.ControlPadding = cp }
            if t.TryGetMetric("control-gap", out var cg) { value.ControlGap = cg }
            if t.TryGetMetric("control-radius", out var cr) { value.ControlRadius = cr }
            if t.TryGetMetric("border-width", out var bw) { value.BorderWidth = bw }
            if t.TryGetMetric("focus-ring-width", out var frw) { value.FocusRingWidth = frw }
            if t.TryGetMetric("focus-ring-offset", out var fro) { value.FocusRingOffset = fro }
            if t.TryGetMetric("font-dejavu", out var dj) && dj > 0.5 {
                value.FontFamily = "DejaVu Sans"
                value.MonoFontFamily = "DejaVu Sans Mono"
            } else if t.TryGetMetric("font-vend", out var vd) && vd > 0.5 {
                value.FontFamily = "Vend Sans"
                value.MonoFontFamily = "JetBrains Mono"
            }
            return value
        }
    }
}
