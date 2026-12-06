package Goo.Widgets.Consumer

import Goo
import Goo.Widgets
import System

internal data struct ConsumerPalette {
    var IsDark bool
    var CanvasColor Color
    var PanelColor Color
    var RaisedColor Color
    var OverlayColor Color
    var FieldColor Color
    var HoverColor Color
    var PressedColor Color
    var ActiveColor Color
    var BorderColor Color
    var InputBorderColor Color
    var StrongBorderColor Color
    var SunkenColor Color
    var TextColor Color
    var MutedTextColor Color
    var FaintTextColor Color
    var DisabledTextColor Color
    var AccentColor Color
    var OnAccentColor Color
    var InfoColor Color
    var SuccessColor Color
    var WarningColor Color
    var DangerColor Color
    var DangerFillColor Color
    var FocusColor Color
    var LinkColor Color
    var FontFamily string = ""
    var MonoFontFamily string = "monospace"
    var FontSize float64 = 14.0
    var FontWeight int32 = 400
    var LineHeight float64 = 1.43
    var ControlHeight float64 = 32.0
    var ControlPadding float64 = 12.0
    var ControlGap float64 = 8.0
    var PanelPadding float64 = 16.0
    var ControlRadius float64? = 6.0
    var PanelRadius float64? = 10.0
    var BorderWidth float64 = 1.0
    var Spacing float64 = 4.0
    var FocusRingWidth float64 = 2.0
    var FocusRingOffset float64 = 2.0
    var SeriesPalette []Color
    var Syntax SyntaxPalette

    internal prop CanvasStyle Style {
        get -> Style{
            BackgroundColor: CanvasColor,
            Color: TextColor,
            FontFamily: FontFamily,
            FontSize: FontSize,
            FontWeight: FontWeight,
            LineHeight: LineHeight,
        }
    }

    internal func ToneColor(tone Tone) Color -> switch tone {
        case Tone.Info: InfoColor
        case Tone.Success: SuccessColor
        case Tone.Warning: WarningColor
        case Tone.Danger: DangerColor
        default: AccentColor
    }
}

internal class ConsumerThemes {
    shared {
        private func applyBoneTokens(t Theme) {
            t.SetColor("canvas", Color.Parse("#f3f3f1"))
            t.SetColor("panel", Color.Parse("#fafaf9"))
            t.SetColor("raised", Color.Parse("#ffffff"))
            t.SetColor("overlay", Color.Parse("#ffffff"))
            t.SetColor("field", Color.Parse("#ffffff"))
            t.SetColor("sunken", Color.Parse("#ebebe7"))
            t.SetColor("hover", Color.Parse("#e8e8e5"))
            t.SetColor("pressed", Color.Parse("#dededa"))
            t.SetColor("active", Color.Parse("#e4ecfc"))
            t.SetColor("border", Color.Parse("#cbcbc6"))
            t.SetColor("input-border", Color.Parse("#83868d"))
            t.SetColor("strong-border", Color.Parse("#6a6d75"))
            t.SetColor("text", Color.Parse("#17181c"))
            t.SetColor("muted-text", Color.Parse("#4b4e57"))
            t.SetColor("placeholder", Color.Parse("#4b4e57"))
            t.SetColor("faint-text", Color.Parse("#61646d"))
            t.SetColor("subtle-text", Color.Parse("#4b4e57"))
            t.SetColor("disabled-text", Color.Parse("#9a9ca3"))
            t.SetColor("accent", Color.Parse("#2f67e0"))
            t.SetColor("on-accent", Color.Parse("#ffffff"))
            t.SetColor("accent-hover", Color.Parse("#2a5dcc"))
            t.SetColor("accent-pressed", Color.Parse("#244fae"))
            t.SetColor("info", Color.Parse("#2456c4"))
            t.SetColor("info-fill", Color.Parse("#e6eefc"))
            t.SetColor("success", Color.Parse("#21703f"))
            t.SetColor("success-fill", Color.Parse("#e3f2e8"))
            t.SetColor("warning", Color.Parse("#8a5a00"))
            t.SetColor("warning-fill", Color.Parse("#f8eedb"))
            t.SetColor("danger", Color.Parse("#b8322a"))
            t.SetColor("danger-fill", Color.Parse("#c93a32"))
            t.SetColor("danger-hover", Color.Parse("#b0322b"))
            t.SetColor("danger-quiet", Color.Parse("#fbe6e3"))
            t.SetColor("link", Color.Parse("#2456c4"))
            t.SetColor("focus", Color.Parse("#2456c4"))
        }

        private func applyInkTokens(t Theme) {
            t.SetColor("canvas", Color.Parse("#08090c"))
            t.SetColor("panel", Color.Parse("#16181e"))
            t.SetColor("raised", Color.Parse("#1f2229"))
            t.SetColor("overlay", Color.Parse("#22252e"))
            t.SetColor("field", Color.Parse("#040506"))
            t.SetColor("sunken", Color.Parse("#1e2026"))
            t.SetColor("hover", Color.Parse("#2b2f39"))
            t.SetColor("pressed", Color.Parse("#25282f"))
            t.SetColor("active", Color.Parse("#1b2a45"))
            t.SetColor("border", Color.Parse("#3d424d"))
            t.SetColor("input-border", Color.Parse("#747a8a"))
            t.SetColor("strong-border", Color.Parse("#9097a5"))
            t.SetColor("text", Color.Parse("#f9f9fa"))
            t.SetColor("muted-text", Color.Parse("#bfc4cd"))
            t.SetColor("placeholder", Color.Parse("#bfc4cd"))
            t.SetColor("faint-text", Color.Parse("#989eaa"))
            t.SetColor("subtle-text", Color.Parse("#bfc4cd"))
            t.SetColor("disabled-text", Color.Parse("#666c7a"))
            t.SetColor("accent", Color.Parse("#2f67e0"))
            t.SetColor("on-accent", Color.Parse("#ffffff"))
            t.SetColor("accent-hover", Color.Parse("#3a6ee6"))
            t.SetColor("accent-pressed", Color.Parse("#2858c4"))
            t.SetColor("info", Color.Parse("#95baff"))
            t.SetColor("info-fill", Color.Parse("#15213a"))
            t.SetColor("success", Color.Parse("#77d79c"))
            t.SetColor("success-fill", Color.Parse("#11281d"))
            t.SetColor("warning", Color.Parse("#f2c16e"))
            t.SetColor("warning-fill", Color.Parse("#2b2213"))
            t.SetColor("danger", Color.Parse("#ff9487"))
            t.SetColor("danger-fill", Color.Parse("#c93a32"))
            t.SetColor("danger-hover", Color.Parse("#ce3f37"))
            t.SetColor("danger-quiet", Color.Parse("#33191b"))
            t.SetColor("link", Color.Parse("#9cbdff"))
            t.SetColor("focus", Color.Parse("#89afff"))
        }

        internal func Bone() Theme {
            let t = Theme{
                BackgroundColor: Color.Parse("#f3f3f1"),
                Color: Color.Parse("#17181c"),
                FontSize: 14.0,
                LineHeight: 1.43,
                FrameTheme: SystemTheme.Light,
            }
            applyBoneTokens(t)
            return t
        }

        internal func Ink() Theme {
            let t = Theme{
                BackgroundColor: Color.Parse("#08090c"),
                Color: Color.Parse("#f9f9fa"),
                FontSize: 14.0,
                LineHeight: 1.43,
                FrameTheme: SystemTheme.Dark,
            }
            applyInkTokens(t)
            return t
        }

        internal func GitHubDark() Theme {
            let t = Theme{
                BasedOn: Ink(),
                BackgroundColor: Color.Parse("#0d1117"),
                Color: Color.Parse("#e6edf3"),
                FrameTheme: SystemTheme.Dark,
            }
            t.SetColor("canvas", Color.Parse("#0d1117"))
            t.SetColor("panel", Color.Parse("#161b22"))
            t.SetColor("raised", Color.Parse("#21262d"))
            t.SetColor("overlay", Color.Parse("#161b22"))
            t.SetColor("field", Color.Parse("#0d1117"))
            t.SetColor("border", Color.Parse("#30363d"))
            t.SetColor("text", Color.Parse("#e6edf3"))
            t.SetColor("muted-text", Color.Parse("#8b949e"))
            t.SetColor("accent", Color.Parse("#2f81f7"))
            t.SetColor("focus", Color.Parse("#58a6ff"))
            return t
        }

        internal func WithHighContrast(baseTheme Theme) Theme {
            let isDark = baseTheme.FrameTheme == SystemTheme.Dark
            let bg = isDark ? Color.Black : Color.White
            let fg = isDark ? Color.White : Color.Black
            let t = Theme{
                BasedOn: baseTheme,
                BackgroundColor: bg,
                Color: fg,
                FrameTheme: isDark ? SystemTheme.Dark : SystemTheme.Light,
            }
            t.SetColor("canvas", bg)
            t.SetColor("panel", bg)
            t.SetColor("raised", bg)
            t.SetColor("overlay", bg)
            t.SetColor("field", bg)
            t.SetColor("text", fg)
            t.SetColor("muted-text", fg)
            t.SetColor("border", fg)
            t.SetColor("input-border", fg)
            t.SetColor("strong-border", fg)
            t.SetColor("focus", isDark ? Color.Parse("#ffff00") : Color.Parse("#0000cc"))
            t.SetMetric("high-contrast", 1.0)
            t.SetMetric("border-width", 2.0)
            return t
        }

        internal func Default() Theme {
            let light = Bone()
            let dark = Ink()
            light.HighContrast = WithHighContrast(light)
            dark.HighContrast = WithHighContrast(dark)
            light.Dark = dark
            return light
        }

        internal func DefaultRtl() Theme {
            let light = Theme{BasedOn: Bone(), Direction: Direction.RightToLeft, FrameTheme: SystemTheme.Light}
            light.SetMetric("direction", 2.0)
            let dark = Theme{BasedOn: Ink(), Direction: Direction.RightToLeft, FrameTheme: SystemTheme.Dark}
            dark.SetMetric("direction", 2.0)
            light.Dark = dark
            return light
        }

        internal func DefaultDejaVu() Theme {
            let light = Theme{BasedOn: Bone(), FontFamily: "DejaVu Sans", FrameTheme: SystemTheme.Light}
            light.SetMetric("font-dejavu", 1.0)
            let dark = Theme{BasedOn: Ink(), FontFamily: "DejaVu Sans", FrameTheme: SystemTheme.Dark}
            dark.SetMetric("font-dejavu", 1.0)
            light.Dark = dark
            return light
        }

        internal func WithFocusRing(width float64, offset float64) Theme {
            let t = Theme{BasedOn: Bone(), FrameTheme: SystemTheme.Light}
            t.SetMetric("focus-ring-width", width)
            t.SetMetric("focus-ring-offset", offset)
            return t
        }

        internal func WithRadii(control float64, panel float64, sm float64, md float64, lg float64, xl float64) Theme {
            let t = Theme{BasedOn: Bone(), FrameTheme: SystemTheme.Light}
            t.SetMetric("control-radius", control)
            t.SetMetric("panel-radius", panel)
            t.SetMetric("radius-sm", sm)
            t.SetMetric("radius-md", md)
            t.SetMetric("radius-lg", lg)
            t.SetMetric("radius-xl", xl)
            return t
        }

        internal func WithPanelColor(panel Color) Theme {
            let t = Theme{BasedOn: Bone(), FrameTheme: SystemTheme.Light}
            t.SetColor("panel", panel)
            return t
        }

        internal func WithTransitionZero(baseTheme Theme) Theme {
            let t = Theme{BasedOn: baseTheme, FrameTheme: baseTheme.FrameTheme}
            t.SetMetric("transition-ms", 0.0)
            return t
        }

        internal func WithTextScale(baseTheme Theme?, scale float64) Theme {
            let parent = baseTheme ?? Bone()
            let t = Theme{BasedOn: parent, FrameTheme: parent.FrameTheme}
            t.SetMetric("text-scale", scale)
            return t
        }

        internal func Attach(window Window, theme Theme? = nil) {
            if let value = theme {
                window.Theme = value
                if value.Dark != nil {
                    window.ThemeMode = ThemeMode.Light
                }
            } else {
                window.Theme = Default()
                window.ThemeMode = ThemeMode.Light
            }
        }
    }
}

internal class ConsumerTheme {
    shared {
        private func from(active Theme?, scale float64) ConsumerPalette {
            let isDark = active?.FrameTheme == SystemTheme.Dark
            var p = isDark
                ? ConsumerPalette{
                    IsDark: true,
                    CanvasColor: Color.Parse("#08090c"),
                    PanelColor: Color.Parse("#16181e"),
                    RaisedColor: Color.Parse("#1f2229"),
                    OverlayColor: Color.Parse("#22252e"),
                    FieldColor: Color.Parse("#040506"),
                    HoverColor: Color.Parse("#2b2f39"),
                    PressedColor: Color.Parse("#25282f"),
                    ActiveColor: Color.Parse("#1b2a45"),
                    BorderColor: Color.Parse("#3d424d"),
                    InputBorderColor: Color.Parse("#747a8a"),
                    StrongBorderColor: Color.Parse("#9097a5"),
                    SunkenColor: Color.Parse("#1e2026"),
                    TextColor: Color.Parse("#f9f9fa"),
                    MutedTextColor: Color.Parse("#bfc4cd"),
                    FaintTextColor: Color.Parse("#989eaa"),
                    DisabledTextColor: Color.Parse("#666c7a"),
                    AccentColor: Color.Parse("#2f67e0"),
                    OnAccentColor: Color.Parse("#ffffff"),
                    InfoColor: Color.Parse("#95baff"),
                    SuccessColor: Color.Parse("#77d79c"),
                    WarningColor: Color.Parse("#f2c16e"),
                    DangerColor: Color.Parse("#ff9487"),
                    DangerFillColor: Color.Parse("#c93a32"),
                    FocusColor: Color.Parse("#89afff"),
                    LinkColor: Color.Parse("#9cbdff"),
                    SeriesPalette: []Color{Color.Parse("#6fa6de"), Color.Parse("#6cbc5f"), Color.Parse("#f9a238"), Color.Parse("#bd95dc"), Color.Parse("#ef6a4d"), Color.Parse("#58bdc3"), Color.Parse("#df89ae"), Color.Parse("#b9bd70")},
                    Syntax: SyntaxPalette{Keyword: Color.Parse("#bd95dc"), String: Color.Parse("#6cbc5f"), Number: Color.Parse("#f9a238"), Comment: Color.Parse("#9099a8"), Function: Color.Parse("#6fa6de"), Type: Color.Parse("#58bdc3"), Punctuation: Color.Parse("#b8bfc9")},
                }
                : ConsumerPalette{
                    IsDark: false,
                    CanvasColor: Color.Parse("#f3f3f1"),
                    PanelColor: Color.Parse("#fafaf9"),
                    RaisedColor: Color.Parse("#ffffff"),
                    OverlayColor: Color.Parse("#ffffff"),
                    FieldColor: Color.Parse("#ffffff"),
                    HoverColor: Color.Parse("#e8e8e5"),
                    PressedColor: Color.Parse("#dededa"),
                    ActiveColor: Color.Parse("#e4ecfc"),
                    BorderColor: Color.Parse("#cbcbc6"),
                    InputBorderColor: Color.Parse("#83868d"),
                    StrongBorderColor: Color.Parse("#6a6d75"),
                    SunkenColor: Color.Parse("#ebebe7"),
                    TextColor: Color.Parse("#17181c"),
                    MutedTextColor: Color.Parse("#4b4e57"),
                    FaintTextColor: Color.Parse("#61646d"),
                    DisabledTextColor: Color.Parse("#9a9ca3"),
                    AccentColor: Color.Parse("#2f67e0"),
                    OnAccentColor: Color.Parse("#ffffff"),
                    InfoColor: Color.Parse("#2456c4"),
                    SuccessColor: Color.Parse("#21703f"),
                    WarningColor: Color.Parse("#8a5a00"),
                    DangerColor: Color.Parse("#b8322a"),
                    DangerFillColor: Color.Parse("#c93a32"),
                    FocusColor: Color.Parse("#2456c4"),
                    LinkColor: Color.Parse("#2456c4"),
                    SeriesPalette: []Color{Color.Parse("#245b91"), Color.Parse("#30672a"), Color.Parse("#805019"), Color.Parse("#71468c"), Color.Parse("#a43723"), Color.Parse("#19666c"), Color.Parse("#933f68"), Color.Parse("#62651d")},
                    Syntax: SyntaxPalette{Keyword: Color.Parse("#71468c"), String: Color.Parse("#30672a"), Number: Color.Parse("#805019"), Comment: Color.Parse("#5e6676"), Function: Color.Parse("#245b91"), Type: Color.Parse("#19666c"), Punctuation: Color.Parse("#4a5161")},
                }
            if let t = active {
                if t.TryGetColor("canvas", out var cCanvas) { p.CanvasColor = cCanvas }
                if t.TryGetColor("panel", out var cPanel) { p.PanelColor = cPanel }
                if t.TryGetColor("raised", out var cRaised) { p.RaisedColor = cRaised }
                if t.TryGetColor("active", out var cActive) { p.ActiveColor = cActive }
                if t.TryGetColor("hover", out var cHover) { p.HoverColor = cHover }
                if t.TryGetColor("text", out var cText) { p.TextColor = cText }
                if t.TryGetColor("muted-text", out var cMuted) { p.MutedTextColor = cMuted }
                if t.TryGetColor("disabled-text", out var cDisabled) { p.DisabledTextColor = cDisabled }
                if t.TryGetColor("accent", out var cAccent) { p.AccentColor = cAccent }
                if t.TryGetColor("on-accent", out var cOnAccent) { p.OnAccentColor = cOnAccent }
                if t.TryGetColor("danger-fill", out var cDangerFill) { p.DangerFillColor = cDangerFill }
                if t.TryGetColor("focus", out var cFocus) { p.FocusColor = cFocus }
                if t.TryGetMetric("spacing", out var mSpacing) { p.Spacing = mSpacing }
                if t.TryGetMetric("control-height", out var mCh) { p.ControlHeight = mCh }
                if t.TryGetMetric("control-padding", out var mCp) { p.ControlPadding = mCp }
                if t.TryGetMetric("control-gap", out var mCg) { p.ControlGap = mCg }
                if t.TryGetMetric("panel-padding", out var mPp) { p.PanelPadding = mPp }
                if t.TryGetMetric("control-radius", out var mCr) { p.ControlRadius = mCr }
                if t.TryGetMetric("panel-radius", out var mPr) { p.PanelRadius = mPr }
                if t.TryGetMetric("border-width", out var mBw) { p.BorderWidth = mBw }
                if t.TryGetMetric("focus-ring-width", out var mFrw) { p.FocusRingWidth = mFrw }
                if t.TryGetMetric("focus-ring-offset", out var mFro) { p.FocusRingOffset = mFro }
                if t.TryGetMetric("font-size", out var mFs) { p.FontSize = mFs }
                if t.TryGetMetric("font-dejavu", out var mDj) && mDj > 0.5 {
                    p.FontFamily = "DejaVu Sans"
                    p.MonoFontFamily = "DejaVu Sans Mono"
                } else if t.TryGetMetric("font-vend", out var mVd) && mVd > 0.5 {
                    p.FontFamily = "Vend Sans"
                    p.MonoFontFamily = "JetBrains Mono"
                }
                if t.TryGetMetric("text-scale", out var mScale) && mScale > 0.0 {
                    p.FontSize = p.FontSize * mScale
                    p.ControlHeight = p.ControlHeight * mScale
                }
            }
            if scale != 1.0 && Double.IsFinite(scale) && scale > 0.0 {
                p.FontSize = p.FontSize * scale
                p.ControlHeight = p.ControlHeight * scale
            }
            return p
        }

        internal func Read() ConsumerPalette -> from(Theme.Read(), 1.0)

        internal func Read(window Window) ConsumerPalette ->
            from(Theme.Read(window), float64(window.Preferences.TextScaleFactor ?? 1.0F))
    }
}
