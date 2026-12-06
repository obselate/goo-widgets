package Goo.Widgets.Gallery

import Goo
import Goo.Widgets
import Goo.Widgets.Actions
import Goo.Widgets.Inputs
import System

internal data struct GalleryPalette {
    var IsDark bool
    var Glass bool
    var CanvasColor Color
    var PanelColor Color
    var RaisedColor Color
    var OverlayColor Color
    var FieldColor Color
    var HoverColor Color
    var PressedColor Color
    var BorderColor Color
    var InputBorderColor Color
    var StrongBorderColor Color
    var SunkenColor Color
    var ActiveColor Color
    var TextColor Color
    var MutedTextColor Color
    var FaintTextColor Color
    var AccentColor Color
    var OnAccentColor Color
    var AccentHoverColor Color
    var AccentPressedColor Color
    var LinkColor Color
    var FocusColor Color
    var InfoFillColor Color
    var SuccessColor Color
    var SuccessFillColor Color
    var DangerColor Color
    var DangerFillColor Color
    var DangerHoverColor Color
    var DangerQuietColor Color
    var GlassColor Color?
    var HighlightColor Color
    var HairlineColor Color
    var ScrollbarColor Color
    var FontFamily string = "Vend Sans"
    var FontSize float64 = 14.0
    var FontWeight int32 = 400
    var LineHeight float64 = 1.43
    var HeadingFontSize float64 = 20.0
    var HeadingFontWeight int32 = 600
    var ControlHeight float64 = 32.0
    var ControlRadius float64? = 6.0
    var PanelRadius float64? = 10.0
    var PanelPadding float64 = 16.0
    var ControlGap float64 = 8.0
    var BorderWidth float64 = 1.0
    var Spacing float64 = 4.0
    var Direction Direction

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

    internal prop GlassStyle Style {
        get -> Style{
            BasedOn: CanvasStyle,
            BackgroundColor: GlassColor ?? CanvasColor,
            BorderColor: HairlineColor,
            BorderWidth: BorderWidth,
            BorderRadius: PanelRadius ?? 10.0,
            BoxShadows: []BoxShadow{BoxShadow{Inset: true, OffsetY: 1.0, Color: HighlightColor}},
        }
    }

    internal prop PanelStyle Style {
        get -> Style{
            BackgroundColor: PanelColor,
            BorderColor: Glass ? HairlineColor : BorderColor,
            BorderWidth: BorderWidth,
            BorderRadius: PanelRadius ?? 10.0,
            BoxShadows: Glass
                ? []BoxShadow{
                    BoxShadow{OffsetY: 1.0, Blur: 2.0, Color: IsDark ? Color.Black.WithAlpha(0.50) : Color.Rgba(16, 18, 24, 20)},
                    BoxShadow{Inset: true, OffsetY: 1.0, Color: HighlightColor},
                }
                : IsDark
                    ? []BoxShadow{
                        BoxShadow{Inset: true, OffsetY: 1.0, Color: Color.White.WithAlpha(0.10)},
                        BoxShadow{OffsetY: 1.0, Blur: 3.0, Color: Color.Black.WithAlpha(0.60)},
                    }
                    : []BoxShadow{
                        BoxShadow{OffsetY: 1.0, Color: Color.Rgba(16, 18, 24, 15)},
                        BoxShadow{OffsetY: 1.0, Blur: 3.0, Color: Color.Rgba(16, 18, 24, 20)},
                        BoxShadow{OffsetY: 10.0, Blur: 30.0, Color: Color.Rgba(16, 18, 24, 20)},
                    },
        }
    }

    internal prop FocusStyle Style {
        get -> Style{
            OutlineColor: FocusColor,
            OutlineWidth: 2.0,
            OutlineOffset: 2.0,
        }
    }

    internal prop Scrollbar Scrollbar {
        get -> Scrollbar{
            Track: Container{
                Width: 8.0,
                Height: 8.0,
                BackgroundColor: Color.Transparent,
            },
            Thumb: Container{
                Width: 6.0,
                Height: 6.0,
                BorderRadius: 3.0,
                BackgroundColor: ScrollbarColor,
            },
        }
    }

    internal prop Button ActionButton {
        get -> ActionButton{
            BackgroundColor: RaisedColor,
            HoverBackgroundColor: HoverColor,
            ActiveBackgroundColor: PressedColor,
            BorderColor: InputBorderColor,
            TextColor: TextColor,
        }
    }

    internal prop PrimaryButton ActionButton {
        get -> ActionButton{
            BackgroundColor: AccentColor,
            HoverBackgroundColor: AccentHoverColor,
            ActiveBackgroundColor: AccentPressedColor,
            BorderColor: AccentColor,
            TextColor: OnAccentColor,
        }
    }

    internal prop OutlineButton ActionButton {
        get -> ActionButton{
            BackgroundColor: Color.Transparent,
            HoverBackgroundColor: HoverColor,
            ActiveBackgroundColor: PressedColor,
            BorderColor: InputBorderColor,
            TextColor: TextColor,
        }
    }

    internal prop SubtleButton ActionButton {
        get -> ActionButton{
            BackgroundColor: Color.Transparent,
            HoverBackgroundColor: HoverColor,
            ActiveBackgroundColor: PressedColor,
            BorderColor: Color.Transparent,
            TextColor: TextColor,
        }
    }

    internal prop LinkButton ActionButton {
        get -> ActionButton{
            BackgroundColor: Color.Transparent,
            HoverBackgroundColor: Color.Transparent,
            ActiveBackgroundColor: Color.Transparent,
            BorderColor: Color.Transparent,
            TextColor: LinkColor,
            MinWidth: 0.0,
            PaddingHorizontal: 0.0,
        }
    }

    internal prop TextField TextField {
        get -> TextField{}
    }
}

internal class GalleryTheme {
    shared {
        private func buildBone(rightToLeft bool) Theme {
            let t = Theme{
                BackgroundColor: Color.Parse("#f3f3f1"),
                Color: Color.Parse("#17181c"),
                FontFamily: "Vend Sans",
                FontSize: 14.0,
                LineHeight: 1.43,
                Direction: rightToLeft ? Direction.RightToLeft : Direction.Auto,
                FrameTheme: SystemTheme.Light,
            }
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
            t.SetColor("faint-text", Color.Parse("#61646d"))
            t.SetColor("accent", Color.Parse("#2f67e0"))
            t.SetColor("on-accent", Color.Parse("#ffffff"))
            t.SetColor("accent-hover", Color.Parse("#2a5dcc"))
            t.SetColor("accent-pressed", Color.Parse("#244fae"))
            t.SetColor("link", Color.Parse("#2456c4"))
            t.SetColor("focus", Color.Parse("#2456c4"))
            t.SetColor("info-fill", Color.Parse("#e6eefc"))
            t.SetColor("success", Color.Parse("#21703f"))
            t.SetColor("success-fill", Color.Parse("#e3f2e8"))
            t.SetColor("danger", Color.Parse("#b8322a"))
            t.SetColor("danger-fill", Color.Parse("#c93a32"))
            t.SetColor("danger-hover", Color.Parse("#b0322b"))
            t.SetColor("danger-quiet", Color.Parse("#fbe6e3"))
            t.SetMetric("font-vend", 1.0)
            if rightToLeft { t.SetMetric("direction", 2.0) }
            return t
        }

        private func buildInk(rightToLeft bool) Theme {
            let t = Theme{
                BackgroundColor: Color.Parse("#08090c"),
                Color: Color.Parse("#f9f9fa"),
                FontFamily: "Vend Sans",
                FontSize: 14.0,
                LineHeight: 1.43,
                Direction: rightToLeft ? Direction.RightToLeft : Direction.Auto,
                FrameTheme: SystemTheme.Dark,
            }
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
            t.SetColor("faint-text", Color.Parse("#989eaa"))
            t.SetColor("accent", Color.Parse("#2f67e0"))
            t.SetColor("on-accent", Color.Parse("#ffffff"))
            t.SetColor("accent-hover", Color.Parse("#3a6ee6"))
            t.SetColor("accent-pressed", Color.Parse("#2858c4"))
            t.SetColor("link", Color.Parse("#9cbdff"))
            t.SetColor("focus", Color.Parse("#89afff"))
            t.SetColor("info-fill", Color.Parse("#15213a"))
            t.SetColor("success", Color.Parse("#77d79c"))
            t.SetColor("success-fill", Color.Parse("#11281d"))
            t.SetColor("danger", Color.Parse("#ff9487"))
            t.SetColor("danger-fill", Color.Parse("#c93a32"))
            t.SetColor("danger-hover", Color.Parse("#ce3f37"))
            t.SetColor("danger-quiet", Color.Parse("#33191b"))
            t.SetMetric("font-vend", 1.0)
            if rightToLeft { t.SetMetric("direction", 2.0) }
            return t
        }

        internal func Default(rightToLeft bool = false) Theme {
            let light = buildBone(rightToLeft)
            light.Dark = buildInk(rightToLeft)
            return light
        }

        internal func WithGlass(active Theme?) Theme {
            let isDark = active?.FrameTheme == SystemTheme.Dark
            let baseTheme = isDark ? buildInk(false) : buildBone(false)
            let glassTint = isDark ? Color.Parse("#16181e").WithAlpha(0.72) : Color.Parse("#f3f3f1").WithAlpha(0.76)
            let panelTint = isDark ? Color.Parse("#16181e").WithAlpha(0.84) : Color.Parse("#fafaf9").WithAlpha(0.88)
            let t = Theme{
                BasedOn: baseTheme,
                BackgroundColor: glassTint,
                Transparent: true,
                Backdrop: WindowBackdrop.Blur,
                BackdropFallbackColor: isDark ? Color.Parse("#08090c") : Color.Parse("#f3f3f1"),
                FrameTheme: isDark ? SystemTheme.Dark : SystemTheme.Light,
            }
            t.SetColor("glass", glassTint)
            t.SetColor("panel", panelTint)
            t.SetColor("highlight", isDark ? Color.White.WithAlpha(0.14) : Color.White.WithAlpha(0.55))
            t.SetColor("hairline", isDark ? Color.White.WithAlpha(0.12) : Color.Black.WithAlpha(0.10))
            return t
        }

        internal func BoneGlass() Theme -> WithGlass(buildBone(false))

        internal func InkGlass() Theme -> WithGlass(buildInk(false))

        internal func Native() Theme {
            let light = buildBone(false)
            light.Dark = buildInk(false)
            return light
        }

        internal func Read() GalleryPalette {
            let active = Theme.Read()
            let isDark = active?.FrameTheme == SystemTheme.Dark
            var p = isDark
                ? GalleryPalette{
                    IsDark: true,
                    CanvasColor: Color.Parse("#08090c"),
                    PanelColor: Color.Parse("#16181e"),
                    RaisedColor: Color.Parse("#1f2229"),
                    OverlayColor: Color.Parse("#22252e"),
                    FieldColor: Color.Parse("#040506"),
                    HoverColor: Color.Parse("#2b2f39"),
                    PressedColor: Color.Parse("#25282f"),
                    BorderColor: Color.Parse("#3d424d"),
                    InputBorderColor: Color.Parse("#747a8a"),
                    StrongBorderColor: Color.Parse("#9097a5"),
                    SunkenColor: Color.Parse("#1e2026"),
                    ActiveColor: Color.Parse("#1b2a45"),
                    TextColor: Color.Parse("#f9f9fa"),
                    MutedTextColor: Color.Parse("#bfc4cd"),
                    FaintTextColor: Color.Parse("#989eaa"),
                    AccentColor: Color.Parse("#2f67e0"),
                    OnAccentColor: Color.Parse("#ffffff"),
                    AccentHoverColor: Color.Parse("#3a6ee6"),
                    AccentPressedColor: Color.Parse("#2858c4"),
                    LinkColor: Color.Parse("#9cbdff"),
                    FocusColor: Color.Parse("#89afff"),
                    InfoFillColor: Color.Parse("#15213a"),
                    SuccessColor: Color.Parse("#77d79c"),
                    SuccessFillColor: Color.Parse("#11281d"),
                    DangerColor: Color.Parse("#ff9487"),
                    DangerFillColor: Color.Parse("#c93a32"),
                    DangerHoverColor: Color.Parse("#ce3f37"),
                    DangerQuietColor: Color.Parse("#33191b"),
                    HighlightColor: Color.White.WithAlpha(0.14),
                    HairlineColor: Color.White.WithAlpha(0.12),
                    ScrollbarColor: Color.White.WithAlpha(0.24),
                }
                : GalleryPalette{
                    IsDark: false,
                    CanvasColor: Color.Parse("#f3f3f1"),
                    PanelColor: Color.Parse("#fafaf9"),
                    RaisedColor: Color.Parse("#ffffff"),
                    OverlayColor: Color.Parse("#ffffff"),
                    FieldColor: Color.Parse("#ffffff"),
                    HoverColor: Color.Parse("#e8e8e5"),
                    PressedColor: Color.Parse("#dededa"),
                    BorderColor: Color.Parse("#cbcbc6"),
                    InputBorderColor: Color.Parse("#83868d"),
                    StrongBorderColor: Color.Parse("#6a6d75"),
                    SunkenColor: Color.Parse("#ebebe7"),
                    ActiveColor: Color.Parse("#e4ecfc"),
                    TextColor: Color.Parse("#17181c"),
                    MutedTextColor: Color.Parse("#4b4e57"),
                    FaintTextColor: Color.Parse("#61646d"),
                    AccentColor: Color.Parse("#2f67e0"),
                    OnAccentColor: Color.Parse("#ffffff"),
                    AccentHoverColor: Color.Parse("#2a5dcc"),
                    AccentPressedColor: Color.Parse("#244fae"),
                    LinkColor: Color.Parse("#2456c4"),
                    FocusColor: Color.Parse("#2456c4"),
                    InfoFillColor: Color.Parse("#e6eefc"),
                    SuccessColor: Color.Parse("#21703f"),
                    SuccessFillColor: Color.Parse("#e3f2e8"),
                    DangerColor: Color.Parse("#b8322a"),
                    DangerFillColor: Color.Parse("#c93a32"),
                    DangerHoverColor: Color.Parse("#b0322b"),
                    DangerQuietColor: Color.Parse("#fbe6e3"),
                    HighlightColor: Color.White.WithAlpha(0.55),
                    HairlineColor: Color.Black.WithAlpha(0.10),
                    ScrollbarColor: Color.Black.WithAlpha(0.24),
                }
            if let t = active {
                if t.TryGetColor("glass", out var g) {
                    p.GlassColor = g
                    p.Glass = true
                }
                if t.TryGetColor("panel", out var pnl) { p.PanelColor = pnl }
                if t.TryGetColor("canvas", out var cvs) { p.CanvasColor = cvs }
                if t.TryGetColor("highlight", out var hi) { p.HighlightColor = hi }
                if t.TryGetColor("hairline", out var hl) { p.HairlineColor = hl }
                if t.TryGetMetric("direction", out var dir) && dir > 1.5 { p.Direction = Direction.RightToLeft }
            }
            return p
        }
    }
}
