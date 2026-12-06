package Goo.Widgets

import Goo
import System

internal data partial struct WidgetTheme {
    shared {
        internal prop DefaultDark WidgetTheme {
            get -> WidgetTheme{
                CanvasColor: Color.Parse("#08090c"),
                PanelColor: Color.Parse("#16181e"),
                RaisedColor: Color.Parse("#1f2229"),
                OverlayColor: Color.Parse("#22252e"),
                FieldColor: Color.Parse("#040506"),
                HoverColor: Color.Parse("#2b2f39"),
                PressedColor: Color.Parse("#25282f"),
                BorderColor: Color.Parse("#3d424d"),
                InputBorderColor: Color.Parse("#747a8a"),
                TextColor: Color.Parse("#f9f9fa"),
                MutedTextColor: Color.Parse("#bfc4cd"),
                PlaceholderColor: Color.Parse("#bfc4cd"),
                FaintTextColor: Color.Parse("#989eaa"),
                AccentColor: Color.Parse("#2f67e0"),
                OnAccentColor: Color.Parse("#ffffff"),
                AccentHoverColor: Color.Parse("#3a6ee6"),
                AccentPressedColor: Color.Parse("#2858c4"),
                InfoColor: Color.Parse("#95baff"),
                SuccessColor: Color.Parse("#77d79c"),
                WarningColor: Color.Parse("#f2c16e"),
                DangerColor: Color.Parse("#ff9487"),
                DangerFillColor: Color.Parse("#c93a32"),
                DangerHoverColor: Color.Parse("#ce3f37"),
                SunkenColor: Color.Parse("#1e2026"),
                ActiveColor: Color.Parse("#1b2a45"),
                StrongBorderColor: Color.Parse("#9097a5"),
                SubtleTextColor: Color.Parse("#bfc4cd"),
                DisabledTextColor: Color.Parse("#666c7a"),
                LinkColor: Color.Parse("#9cbdff"),
                FocusColor: Color.Parse("#89afff"),
                InfoFillColor: Color.Parse("#15213a"),
                SuccessFillColor: Color.Parse("#11281d"),
                WarningFillColor: Color.Parse("#2b2213"),
                DangerQuietColor: Color.Parse("#33191b"),
                RadiusSm: 4.0,
                RadiusMd: 6.0,
                RadiusLg: 10.0,
                RadiusXl: 14.0,
                LineHeight: 1.43,
                LabelFontSize: 13.0,
                OverlineFontSize: 11.0,
                CodeFontSize: 13.0,
                ElevationSm: BoxShadow{OffsetY: 1.0, Blur: 2.0, Color: Color.Black.WithAlpha(0.50)},
                ElevationMd: BoxShadow{OffsetY: 8.0, Blur: 24.0, Color: Color.Black.WithAlpha(0.45)},
                ElevationLg: BoxShadow{OffsetY: 20.0, Blur: 48.0, Color: Color.Black.WithAlpha(0.55)},
                PanelShadows: []BoxShadow{
                    BoxShadow{Inset: true, OffsetY: 1.0, Color: Color.White.WithAlpha(0.10)},
                    BoxShadow{OffsetY: 1.0, Blur: 3.0, Color: Color.Black.WithAlpha(0.60)},
                },
                OverlayShadows: []BoxShadow{
                    BoxShadow{Inset: true, OffsetY: 1.0, Color: Color.White.WithAlpha(0.12)},
                    BoxShadow{OffsetY: 16.0, Blur: 40.0, Color: Color.Black.WithAlpha(0.70)},
                    BoxShadow{OffsetY: 2.0, Blur: 6.0, Color: Color.Black.WithAlpha(0.50)},
                },
                ControlShadows: []BoxShadow{
                    BoxShadow{Inset: true, OffsetY: 1.0, Color: Color.White.WithAlpha(0.20)},
                    BoxShadow{Inset: true, OffsetY: -1.0, Color: Color.Black.WithAlpha(0.35)},
                    BoxShadow{OffsetY: 1.0, Blur: 2.0, Color: Color.Black.WithAlpha(0.80)},
                },
                FieldShadows: []BoxShadow{
                    BoxShadow{Inset: true, OffsetY: 2.0, Blur: 4.0, Color: Color.Black.WithAlpha(0.80)},
                },
                SeriesPalette: []Color{Color.Parse("#6fa6de"), Color.Parse("#6cbc5f"), Color.Parse("#f9a238"), Color.Parse("#bd95dc"), Color.Parse("#ef6a4d"), Color.Parse("#58bdc3"), Color.Parse("#df89ae"), Color.Parse("#b9bd70")},
                ColorBlindPalette: []Color{Color.Parse("#e69f00"), Color.Parse("#56b4e9"), Color.Parse("#009e73"), Color.Parse("#f0e442"), Color.Parse("#0072b2"), Color.Parse("#d55e00"), Color.Parse("#cc79a7"), Color.Parse("#eeeeee")},
                Syntax: SyntaxPalette{Keyword: Color.Parse("#bd95dc"), String: Color.Parse("#6cbc5f"), Number: Color.Parse("#f9a238"), Comment: Color.Parse("#9099a8"), Function: Color.Parse("#6fa6de"), Type: Color.Parse("#58bdc3"), Punctuation: Color.Parse("#b8bfc9")},
                FontFamily: "",
                HeadingFontFamily: "",
                MonoFontFamily: "monospace",
                FontSize: 14.0,
                FontWeight: 400,
                ControlHeight: 32.0,
                ControlRadius: 6.0,
                PanelRadius: 10.0,
                BorderWidth: 1.0,
                Spacing: 4.0,
                TransitionMs: 0.0,
            }
        }

        internal prop Default WidgetTheme {
            get -> DefaultDark with{
                CanvasColor = Color.Parse("#f3f3f1"),
                PanelColor = Color.Parse("#fafaf9"),
                RaisedColor = Color.Parse("#ffffff"),
                OverlayColor = Color.Parse("#ffffff"),
                FieldColor = Color.Parse("#ffffff"),
                HoverColor = Color.Parse("#e8e8e5"),
                PressedColor = Color.Parse("#dededa"),
                BorderColor = Color.Parse("#cbcbc6"),
                InputBorderColor = Color.Parse("#83868d"),
                TextColor = Color.Parse("#17181c"),
                MutedTextColor = Color.Parse("#4b4e57"),
                PlaceholderColor = Color.Parse("#4b4e57"),
                FaintTextColor = Color.Parse("#61646d"),
                AccentHoverColor = Color.Parse("#2a5dcc"),
                AccentPressedColor = Color.Parse("#244fae"),
                InfoColor = Color.Parse("#2456c4"),
                SuccessColor = Color.Parse("#21703f"),
                WarningColor = Color.Parse("#8a5a00"),
                DangerColor = Color.Parse("#b8322a"),
                DangerHoverColor = Color.Parse("#b0322b"),
                SunkenColor = Color.Parse("#ebebe7"),
                ActiveColor = Color.Parse("#e4ecfc"),
                StrongBorderColor = Color.Parse("#6a6d75"),
                SubtleTextColor = Color.Parse("#4b4e57"),
                DisabledTextColor = Color.Parse("#9a9ca3"),
                LinkColor = Color.Parse("#2456c4"),
                FocusColor = Color.Parse("#2456c4"),
                InfoFillColor = Color.Parse("#e6eefc"),
                SuccessFillColor = Color.Parse("#e3f2e8"),
                WarningFillColor = Color.Parse("#f8eedb"),
                DangerQuietColor = Color.Parse("#fbe6e3"),
                ElevationSm = BoxShadow{OffsetY: 1.0, Blur: 2.0, Color: Color.Rgba(16, 18, 24, 20)},
                ElevationMd = BoxShadow{OffsetY: 6.0, Blur: 20.0, Color: Color.Rgba(16, 18, 24, 26)},
                ElevationLg = BoxShadow{OffsetY: 16.0, Blur: 40.0, Color: Color.Rgba(16, 18, 24, 36)},
                PanelShadows = []BoxShadow{
                    BoxShadow{OffsetY: 1.0, Color: Color.Rgba(16, 18, 24, 15)},
                    BoxShadow{OffsetY: 1.0, Blur: 3.0, Color: Color.Rgba(16, 18, 24, 20)},
                    BoxShadow{OffsetY: 10.0, Blur: 30.0, Color: Color.Rgba(16, 18, 24, 20)},
                },
                OverlayShadows = []BoxShadow{
                    BoxShadow{OffsetY: 16.0, Blur: 40.0, Color: Color.Rgba(16, 18, 24, 46)},
                    BoxShadow{OffsetY: 2.0, Blur: 6.0, Color: Color.Rgba(16, 18, 24, 31)},
                },
                ControlShadows = []BoxShadow{
                    BoxShadow{OffsetY: 1.0, Color: Color.Rgba(16, 18, 24, 71)},
                    BoxShadow{Inset: true, OffsetY: -1.0, Color: Color.Rgba(16, 18, 24, 15)},
                    BoxShadow{OffsetY: 3.0, Blur: 8.0, Color: Color.Rgba(16, 18, 24, 26)},
                },
                FieldShadows = []BoxShadow{
                    BoxShadow{Inset: true, OffsetY: 2.0, Blur: 4.0, Color: Color.Rgba(16, 18, 24, 41)},
                },
                SeriesPalette = []Color{Color.Parse("#245b91"), Color.Parse("#30672a"), Color.Parse("#805019"), Color.Parse("#71468c"), Color.Parse("#a43723"), Color.Parse("#19666c"), Color.Parse("#933f68"), Color.Parse("#62651d")},
                ColorBlindPalette = []Color{Color.Parse("#986800"), Color.Parse("#24769c"), Color.Parse("#007450"), Color.Parse("#777000"), Color.Parse("#0072b2"), Color.Parse("#b64d00"), Color.Parse("#9b4d79"), Color.Parse("#090b10")},
                Syntax = SyntaxPalette{Keyword: Color.Parse("#71468c"), String: Color.Parse("#30672a"), Number: Color.Parse("#805019"), Comment: Color.Parse("#5e6676"), Function: Color.Parse("#245b91"), Type: Color.Parse("#19666c"), Punctuation: Color.Parse("#4a5161")},
            }
        }

        internal func From(active Goo.Theme?, preferences PlatformPreferences) WidgetTheme {
            let hcPref = preferences.HighContrast == true
            let scalePref = float64(preferences.TextScaleFactor ?? 1.0F)
            let reducedPref = preferences.ReducedMotion == true
            guard let t = active else {
                return Default.WithAccessibility(hcPref, scalePref, reducedPref)
            }

            let hasBg = t.TryGetBackgroundColor(out var bg)
            let hasFg = t.TryGetTextColor(out var fg)
            let isDark = if let ft = t.FrameTheme {
                ft == SystemTheme.Dark
            } else if hasBg && hasFg {
                Luminance(fg.R, fg.G, fg.B) > Luminance(bg.R, bg.G, bg.B)
            } else {
                false
            }
            var value = isDark ? DefaultDark : Default
            if hasBg {
                if bg.A < 1.0F {
                    value.GlassColor = bg
                    if let fb = t.BackdropFallbackColor { value.CanvasColor = fb }
                } else {
                    value.CanvasColor = bg
                }
            }
            if hasFg { value.TextColor = fg }

            if t.TryGetColor("canvas", out var cCanvas) { value.CanvasColor = cCanvas }
            if t.TryGetColor("panel", out var cPanel) { value.PanelColor = cPanel }
            else if hasBg && bg.A == 1.0F { value.PanelColor = value.Mix(bg, isDark ? Color.White : Color.Black, isDark ? 0.06F : 0.02F) }
            if t.TryGetColor("raised", out var cRaised) { value.RaisedColor = cRaised }
            else if let btn = t.Button {
                if btn.TryGetBackgroundColor(out var btnBg) { value.RaisedColor = btnBg }
            }
            if t.TryGetColor("overlay", out var cOverlay) { value.OverlayColor = cOverlay }
            if t.TryGetColor("field", out var cField) { value.FieldColor = cField }
            else if let entry = t.TextEntry {
                if entry.TryGetBackgroundColor(out var entryBg) { value.FieldColor = entryBg }
            }
            if t.TryGetColor("sunken", out var cSunken) { value.SunkenColor = cSunken }
            if t.TryGetColor("hover", out var cHover) { value.HoverColor = cHover }
            if t.TryGetColor("hover-text", out var cHoverText) { value.HoverTextColor = cHoverText }
            if t.TryGetColor("pressed", out var cPressed) { value.PressedColor = cPressed }
            if t.TryGetColor("active", out var cActive) { value.ActiveColor = cActive }
            if t.TryGetColor("border", out var cBorder) { value.BorderColor = cBorder }
            if t.TryGetColor("input-border", out var cInputBorder) { value.InputBorderColor = cInputBorder }
            if t.TryGetColor("strong-border", out var cStrongBorder) { value.StrongBorderColor = cStrongBorder }
            if t.TryGetColor("text", out var cText) { value.TextColor = cText }
            if t.TryGetColor("muted-text", out var cMuted) { value.MutedTextColor = cMuted }
            if t.TryGetColor("placeholder", out var cPlaceholder) { value.PlaceholderColor = cPlaceholder }
            if t.TryGetColor("faint-text", out var cFaint) { value.FaintTextColor = cFaint }
            if t.TryGetColor("subtle-text", out var cSubtle) { value.SubtleTextColor = cSubtle }
            if t.TryGetColor("disabled-text", out var cDisabled) { value.DisabledTextColor = cDisabled }
            if t.TryGetColor("accent", out var cAccent) { value.AccentColor = cAccent }
            if t.TryGetColor("on-accent", out var cOnAccent) { value.OnAccentColor = cOnAccent }
            if t.TryGetColor("accent-hover", out var cAccentHover) { value.AccentHoverColor = cAccentHover }
            if t.TryGetColor("accent-pressed", out var cAccentPressed) { value.AccentPressedColor = cAccentPressed }
            if t.TryGetColor("focus", out var cFocus) { value.FocusColor = cFocus }
            if t.TryGetColor("link", out var cLink) { value.LinkColor = cLink }
            if t.TryGetColor("info", out var cInfo) { value.InfoColor = cInfo }
            if t.TryGetColor("info-fill", out var cInfoFill) { value.InfoFillColor = cInfoFill }
            if t.TryGetColor("success", out var cSuccess) { value.SuccessColor = cSuccess }
            if t.TryGetColor("success-fill", out var cSuccessFill) { value.SuccessFillColor = cSuccessFill }
            if t.TryGetColor("warning", out var cWarning) { value.WarningColor = cWarning }
            if t.TryGetColor("warning-fill", out var cWarningFill) { value.WarningFillColor = cWarningFill }
            if t.TryGetColor("danger", out var cDanger) { value.DangerColor = cDanger }
            if t.TryGetColor("danger-fill", out var cDangerFill) { value.DangerFillColor = cDangerFill }
            if t.TryGetColor("danger-hover", out var cDangerHover) { value.DangerHoverColor = cDangerHover }
            if t.TryGetColor("danger-quiet", out var cDangerQuiet) { value.DangerQuietColor = cDangerQuiet }
            if t.TryGetColor("scrollbar", out var cScrollbar) { value.ScrollbarColor = cScrollbar }
            if t.TryGetColor("glass", out var cGlass) { value.GlassColor = cGlass }
            if t.TryGetColor("highlight", out var cHighlight) { value.HighlightColor = cHighlight }
            if t.TryGetColor("hairline", out var cHairline) { value.HairlineColor = cHairline }
            if t.TryGetColor("backdrop", out var cBackdrop) { value.BackdropColor = cBackdrop }

            if t.TryGetColor("series-0", out var s0) {
                let list = [8]Color
                list[0] = s0
                for i in 1 ... 8 {
                    list[i] = t.TryGetColor("series-" + i.ToString(), out var si) ? si : value.SeriesPalette[i % value.SeriesPalette.Length]
                }
                value.SeriesPalette = list
            }
            if t.TryGetColor("cb-0", out var cb0) {
                let list = [8]Color
                list[0] = cb0
                for i in 1 ... 8 {
                    list[i] = t.TryGetColor("cb-" + i.ToString(), out var cbi) ? cbi : value.ColorBlindPalette[i % value.ColorBlindPalette.Length]
                }
                value.ColorBlindPalette = list
            }
            if t.TryGetColor("syntax-keyword", out var sk) {
                value.Syntax = SyntaxPalette{
                    Keyword: sk,
                    String: t.TryGetColor("syntax-string", out var ss) ? ss : value.Syntax.String,
                    Number: t.TryGetColor("syntax-number", out var sn) ? sn : value.Syntax.Number,
                    Comment: t.TryGetColor("syntax-comment", out var sc) ? sc : value.Syntax.Comment,
                    Function: t.TryGetColor("syntax-function", out var sf) ? sf : value.Syntax.Function,
                    Type: t.TryGetColor("syntax-type", out var st) ? st : value.Syntax.Type,
                    Punctuation: t.TryGetColor("syntax-punctuation", out var sp) ? sp : value.Syntax.Punctuation,
                }
            }

            if t.TryGetMetric("spacing", out var mSpacing) { value.Spacing = mSpacing }
            if t.TryGetMetric("control-height", out var mCh) { value.ControlHeight = mCh }
            if t.TryGetMetric("control-min-width", out var mCmw) { value.ControlMinWidth = mCmw }
            if t.TryGetMetric("control-padding", out var mCp) { value.ControlPadding = mCp }
            if t.TryGetMetric("control-gap", out var mCg) { value.ControlGap = mCg }
            if t.TryGetMetric("panel-padding", out var mPp) { value.PanelPadding = mPp }
            if t.TryGetMetric("control-radius", out var mCr) { value.ControlRadius = mCr }
            if t.TryGetMetric("panel-radius", out var mPr) { value.PanelRadius = mPr }
            if t.TryGetMetric("radius-sm", out var mRs) { value.RadiusSm = mRs }
            if t.TryGetMetric("radius-md", out var mRm) { value.RadiusMd = mRm }
            if t.TryGetMetric("radius-lg", out var mRl) { value.RadiusLg = mRl }
            if t.TryGetMetric("radius-xl", out var mRx) { value.RadiusXl = mRx }
            if t.TryGetMetric("border-width", out var mBw) { value.BorderWidth = mBw }
            if t.TryGetMetric("focus-ring-width", out var mFrw) { value.FocusRingWidth = mFrw }
            if t.TryGetMetric("focus-ring-offset", out var mFro) { value.FocusRingOffset = mFro }
            if t.TryGetMetric("disabled-opacity", out var mDo) { value.DisabledOpacity = mDo }
            if t.TryGetMetric("transition-ms", out var mTm) { value.TransitionMs = mTm }
            if t.TryGetMetric("motion-fast-ms", out var mMf) { value.MotionFastMs = mMf }
            if t.TryGetMetric("motion-normal-ms", out var mMn) { value.MotionNormalMs = mMn }
            if t.TryGetMetric("motion-slow-ms", out var mMs) { value.MotionSlowMs = mMs }
            if t.TryGetMetric("overlay-blur", out var mOb) { value.OverlayBlur = mOb }
            if t.TryGetMetric("row-inset", out var mRi) { value.RowInset = mRi }
            if t.TryGetMetric("controls", out var mCtrl) { value.Controls = mCtrl > 0.5 ? ControlStyle.Fluent : ControlStyle.Standard }
            if t.TryGetMetric("selection", out var mSel) {
                value.Selection = mSel > 1.5 ? SelectionStyle.Filled : mSel > 0.5 ? SelectionStyle.Indicator : SelectionStyle.Tint
            }
            if t.TryGetMetric("font-size", out var mFs) { value.FontSize = mFs }
            if t.TryGetMetric("line-height", out var mLh) { value.LineHeight = mLh }
            if t.TryGetMetric("label-font-size", out var mLfs) { value.LabelFontSize = mLfs }
            if t.TryGetMetric("label-font-weight", out var mLfw) { value.LabelFontWeight = int32(mLfw) }
            if t.TryGetMetric("direction", out var mDir) {
                value.Direction = mDir > 1.5 ? Goo.Direction.RightToLeft : mDir > 0.5 ? Goo.Direction.LeftToRight : Goo.Direction.Auto
            }
            if t.TryGetMetric("high-contrast", out var mHc) && mHc > 0.5 {
                value.HighContrast = true
            }
            if t.TryGetMetric("text-scale", out var mScale) && Double.IsFinite(mScale) && mScale > 0.0 {
                value = value.WithTextScale(mScale)
            }
            if t.TryGetMetric("font-dejavu", out var mDj) && mDj > 0.5 {
                value.FontFamily = "DejaVu Sans"
                value.HeadingFontFamily = "DejaVu Sans"
                value.MonoFontFamily = "DejaVu Sans Mono"
            } else if t.TryGetMetric("font-vend", out var mVd) && mVd > 0.5 {
                value.FontFamily = "Vend Sans"
                value.HeadingFontFamily = "Vend Sans"
                value.MonoFontFamily = "JetBrains Mono"
            }

            return value.WithAccessibility(hcPref && !value.HighContrast, scalePref, reducedPref)
        }
    }

    internal func WithTextScale(scale float64) WidgetTheme {
        if !Double.IsFinite(scale) || scale <= 0.0 {
            throw ArgumentOutOfRangeException("scale")
        }
        let ratio = scale / TextScaleFactor
        return this with{
            TextScaleFactor = scale,
            FontSize = FontSize * ratio,
            LabelFontSize = LabelFontSize * ratio,
            CaptionFontSize = CaptionFontSize * ratio,
            HeadingFontSize = HeadingFontSize * ratio,
            DisplayFontSize = DisplayFontSize * ratio,
            H1FontSize = H1FontSize * ratio,
            H2FontSize = H2FontSize * ratio,
            H3FontSize = H3FontSize * ratio,
            H4FontSize = H4FontSize * ratio,
            H5FontSize = H5FontSize * ratio,
            H6FontSize = H6FontSize * ratio,
            SubtitleFontSize = SubtitleFontSize * ratio,
            OverlineFontSize = OverlineFontSize * ratio,
            CodeFontSize = CodeFontSize * ratio,
            ControlHeight = ControlHeight * ratio,
            ControlMinWidth = ControlMinWidth * ratio,
        }
    }

    internal func WithDensity(density Density) WidgetTheme {
        let height = switch density {
            case Density.Compact: 28.0
            case Density.Comfortable: 40.0
            case Density.Touch: 44.0
            default: 32.0
        }
        let padding = switch density {
            case Density.Compact: 8.0
            case Density.Comfortable: 16.0
            case Density.Touch: 16.0
            default: 12.0
        }
        return this with{
            ControlHeight = height * TextScaleFactor,
            ControlPadding = padding,
            ControlGap = if density == Density.Compact {
                4.0
            } else {
                8.0
            },
        }
    }

    internal func WithAccessibility(highContrast bool, platformScale float64, reducedMotion bool) WidgetTheme {
        var value = this
        if highContrast {
            value = value.WithHighContrast()
        }
        value = value.WithTextScale(value.TextScaleFactor * platformScale / value.PlatformTextScaleFactor)
        value.PlatformTextScaleFactor = platformScale
        value.ReducedMotion = reducedMotion
        if reducedMotion {
            value.TransitionMs = 0.0
            value.MotionFastMs = 0.0
            value.MotionNormalMs = 0.0
            value.MotionSlowMs = 0.0
            value.SpinnerPeriodMs = 0.0
        }
        return value
    }
}
