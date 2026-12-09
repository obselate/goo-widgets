package Goo.Widgets

import Goo
import System
import System.Runtime.CompilerServices

internal class WidgetTokens {
    internal let IsDark bool
    internal let Canvas Color
    internal let Panel Color
    internal let Raised Color
    internal let Overlay Color
    internal let Field Color
    internal let Sunken Color
    internal let Hover Color
    internal let Pressed Color
    internal let Active Color
    internal let Border Color
    internal let InputBorder Color
    internal let Text Color
    internal let MutedText Color
    internal let DisabledText Color
    internal let Accent Color
    internal let OnAccent Color
    internal let AccentHover Color
    internal let AccentPressed Color
    internal let Focus Color
    internal let Info Color
    internal let InfoFill Color
    internal let Success Color
    internal let SuccessFill Color
    internal let Warning Color
    internal let WarningFill Color
    internal let Danger Color
    internal let DangerFill Color
    internal let DangerQuiet Color

    internal let Spacing float64
    internal let ControlHeight float64
    internal let ControlPadding float64
    internal let ControlGap float64
    internal let PanelPadding float64
    internal let ControlRadius float64
    internal let PanelRadius float64
    internal let BorderWidth float64
    internal let FocusRingWidth float64
    internal let FocusRingOffset float64
    internal let DisabledOpacity float64
    internal let FontSize float64
    internal let CaptionFontSize float64
    internal let HeadingFontSize float64
    internal let HeadingFontWeight int32
    internal let LabelFontWeight int32
    internal let LineHeight float64
    internal let MonoFontFamily string
    internal let TransitionMs float64
    internal let MotionFastMs float64
    internal let MotionNormalMs float64
    internal let SpinnerPeriodMs float64

    internal let FocusStyle Style
    internal let CardDefault Style
    internal let PanelDefault Style
    internal let FrameDefault Style
    internal let WellDefault Style
    internal let CardButtonDefault Style
    internal let PanelButtonDefault Style
    internal let FrameButtonDefault Style
    internal let WellButtonDefault Style
    internal let MutedTextDefault Style
    internal let CaptionTextDefault Style
    internal let HeadingTextDefault Style
    internal let ProgressTrackDefault Style
    internal let EmptyStateDefault Style
    internal let KbdCapDefault Style
    internal let KbdPlainDefault Style
    internal let DismissButtonDefault Style
    internal let AvatarDefault Style
    internal let AvatarRingDefault Style
    internal let SkeletonDefault Style
    internal let ChipRemoveDefault Style

    private let badgePillDefaults[]Style
    private let badgeDotDefaults[]Style
    private let bannerFilledDefaults[]Style
    private let bannerRuleDefaults[]Style
    private let bannerInlineDefaults[]Style
    private let bannerBarDefaults[]Style
    private let chipDefaults[]Style
    private let chipSelectedDefaults[]Style
    private let progressFillDefaults[]Style

    internal init(source Theme?) {
        let dark = resolveIsDark(source)
        IsDark = dark
        let fallbackBg = dark ? Color.Hex(0x08090C) : Color.Hex(0xF3F3F1)
        let fallbackPanel = dark ? Color.Hex(0x16181E) : Color.Hex(0xFAFAF9)
        let fallbackRaised = dark ? Color.Hex(0x1F2229) : Color.Hex(0xFFFFFF)
        let fallbackOverlay = dark ? Color.Hex(0x22252E) : Color.Hex(0xFFFFFF)
        let fallbackField = dark ? Color.Hex(0x040506) : Color.Hex(0xFFFFFF)
        let fallbackSunken = dark ? Color.Hex(0x1E2026) : Color.Hex(0xEBEBE7)
        let fallbackHover = dark ? Color.Hex(0x2B2F39) : Color.Hex(0xE8E8E5)
        let fallbackPressed = dark ? Color.Hex(0x25282F) : Color.Hex(0xDEDEDA)
        let fallbackActive = dark ? Color.Hex(0x1B2A45) : Color.Hex(0xE4ECFC)
        let fallbackBorder = dark ? Color.Hex(0x3D424D) : Color.Hex(0xCBCBC6)
        let fallbackInputBorder = dark ? Color.Hex(0x747A8A) : Color.Hex(0x83868D)
        let fallbackText = dark ? Color.Hex(0xF9F9FA) : Color.Hex(0x17181C)
        let fallbackMuted = dark ? Color.Hex(0xBFC4CD) : Color.Hex(0x4B4E57)
        let fallbackDisabled = dark ? Color.Hex(0x666C7A) : Color.Hex(0x9A9CA3)
        let fallbackAccent = Color.Hex(0x2F67E0)
        let fallbackOnAccent = Color.Hex(0xFFFFFF)
        let fallbackAccentHover = dark ? Color.Hex(0x3A6EE6) : Color.Hex(0x2A5DCC)
        let fallbackAccentPressed = dark ? Color.Hex(0x2858C4) : Color.Hex(0x244FAE)
        let fallbackFocus = dark ? Color.Hex(0x89AFFF) : Color.Hex(0x2456C4)
        let fallbackInfo = dark ? Color.Hex(0x95BAFF) : Color.Hex(0x2456C4)
        let fallbackInfoFill = dark ? Color.Hex(0x15213A) : Color.Hex(0xE6EEFC)
        let fallbackSuccess = dark ? Color.Hex(0x77D79C) : Color.Hex(0x21703F)
        let fallbackSuccessFill = dark ? Color.Hex(0x11281D) : Color.Hex(0xE3F2E8)
        let fallbackWarning = dark ? Color.Hex(0xF2C16E) : Color.Hex(0x8A5A00)
        let fallbackWarningFill = dark ? Color.Hex(0x2B2213) : Color.Hex(0xF8EEDB)
        let fallbackDanger = dark ? Color.Hex(0xFF9487) : Color.Hex(0xB8322A)
        let fallbackDangerFill = Color.Hex(0xC93A32)
        let fallbackDangerQuiet = dark ? Color.Hex(0x33191B) : Color.Hex(0xFBE6E3)

        let declaredBg = source?.BackgroundColor
        let declaredText = source?.Color
        Canvas = source?.GetColor("canvas", declaredBg ?? fallbackBg) ?? fallbackBg
        Panel = source?.GetColor("panel", fallbackPanel) ?? fallbackPanel
        Raised = source?.GetColor("raised", fallbackRaised) ?? fallbackRaised
        Overlay = source?.GetColor("overlay", fallbackOverlay) ?? fallbackOverlay
        Field = source?.GetColor("field", fallbackField) ?? fallbackField
        Sunken = source?.GetColor("sunken", fallbackSunken) ?? fallbackSunken
        Hover = source?.GetColor("hover", fallbackHover) ?? fallbackHover
        Pressed = source?.GetColor("pressed", fallbackPressed) ?? fallbackPressed
        Active = source?.GetColor("active", fallbackActive) ?? fallbackActive
        Border = source?.GetColor("border", fallbackBorder) ?? fallbackBorder
        InputBorder = source?.GetColor("input-border", fallbackInputBorder) ?? fallbackInputBorder
        Text = source?.GetColor("text", declaredText ?? fallbackText) ?? fallbackText
        MutedText = source?.GetColor("muted-text", fallbackMuted) ?? fallbackMuted
        DisabledText = source?.GetColor("disabled-text", fallbackDisabled) ?? fallbackDisabled
        Accent = source?.GetColor("accent", fallbackAccent) ?? fallbackAccent
        OnAccent = source?.GetColor("on-accent", fallbackOnAccent) ?? fallbackOnAccent
        AccentHover = source?.GetColor("accent-hover", fallbackAccentHover) ?? fallbackAccentHover
        AccentPressed = source?.GetColor("accent-pressed", fallbackAccentPressed) ?? fallbackAccentPressed
        Focus = source?.GetColor("focus", fallbackFocus) ?? fallbackFocus
        Info = source?.GetColor("info", fallbackInfo) ?? fallbackInfo
        InfoFill = source?.GetColor("info-fill", fallbackInfoFill) ?? fallbackInfoFill
        Success = source?.GetColor("success", fallbackSuccess) ?? fallbackSuccess
        SuccessFill = source?.GetColor("success-fill", fallbackSuccessFill) ?? fallbackSuccessFill
        Warning = source?.GetColor("warning", fallbackWarning) ?? fallbackWarning
        WarningFill = source?.GetColor("warning-fill", fallbackWarningFill) ?? fallbackWarningFill
        Danger = source?.GetColor("danger", fallbackDanger) ?? fallbackDanger
        DangerFill = source?.GetColor("danger-fill", fallbackDangerFill) ?? fallbackDangerFill
        DangerQuiet = source?.GetColor("danger-quiet", fallbackDangerQuiet) ?? fallbackDangerQuiet

        Spacing = source?.GetMetric("spacing", 4.0) ?? 4.0
        ControlHeight = source?.GetMetric("control-height", 32.0) ?? 32.0
        ControlPadding = source?.GetMetric("control-padding", 12.0) ?? 12.0
        ControlGap = source?.GetMetric("control-gap", 8.0) ?? 8.0
        PanelPadding = source?.GetMetric("panel-padding", 16.0) ?? 16.0
        ControlRadius = source?.GetMetric("control-radius", 6.0) ?? 6.0
        PanelRadius = source?.GetMetric("panel-radius", 10.0) ?? 10.0
        BorderWidth = source?.GetMetric("border-width", 1.0) ?? 1.0
        FocusRingWidth = source?.GetMetric("focus-ring-width", 2.0) ?? 2.0
        FocusRingOffset = source?.GetMetric("focus-ring-offset", 2.0) ?? 2.0
        DisabledOpacity = source?.GetMetric("disabled-opacity", 0.5) ?? 0.5
        FontSize = source?.GetMetric("font-size", 14.0) ?? 14.0
        CaptionFontSize = source?.GetMetric("caption-font-size", 12.0) ?? 12.0
        HeadingFontSize = source?.GetMetric("heading-font-size", 18.0) ?? 18.0
        HeadingFontWeight = int32(source?.GetMetric("heading-font-weight", 600.0) ?? 600.0)
        LabelFontWeight = int32(source?.GetMetric("label-font-weight", 500.0) ?? 500.0)
        LineHeight = source?.GetMetric("line-height", 1.4) ?? 1.4
        MonoFontFamily = "monospace"
        TransitionMs = source?.GetMetric("transition-ms", 0.0) ?? 0.0
        MotionFastMs = source?.GetMetric("motion-fast-ms", 120.0) ?? 120.0
        MotionNormalMs = source?.GetMetric("motion-normal-ms", 200.0) ?? 200.0
        SpinnerPeriodMs = source?.GetMetric("spinner-period-ms", 1000.0) ?? 1000.0

        FocusStyle = Style{
            OutlineWidth: Math.Max(1.0, FocusRingWidth),
            OutlineColor: Focus,
            OutlineOffset: FocusRingOffset,
        }

        CardDefault = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Padding: PanelPadding,
            Gap: ControlGap,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        PanelDefault = Style{BasedOn: CardDefault, BorderRadius: 0.0,}
        FrameDefault = Style{BasedOn: CardDefault, BackgroundColor: Color.Transparent,}
        WellDefault = Style{BasedOn: CardDefault, BackgroundColor: Sunken,}

        let cardInteraction = Style{
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Panel, Color: DisabledText, Opacity: DisabledOpacity},
        }
        CardButtonDefault = Style{
            BasedOn: CardDefault,
            HoverStyle: cardInteraction.HoverStyle,
            ActiveStyle: cardInteraction.ActiveStyle,
            FocusStyle: FocusStyle,
            DisabledStyle: cardInteraction.DisabledStyle
        }
        PanelButtonDefault = Style{
            BasedOn: PanelDefault,
            HoverStyle: cardInteraction.HoverStyle,
            ActiveStyle: cardInteraction.ActiveStyle,
            FocusStyle: FocusStyle,
            DisabledStyle: cardInteraction.DisabledStyle
        }
        FrameButtonDefault = Style{
            BasedOn: FrameDefault,
            HoverStyle: cardInteraction.HoverStyle,
            ActiveStyle: cardInteraction.ActiveStyle,
            FocusStyle: FocusStyle,
            DisabledStyle: cardInteraction.DisabledStyle
        }
        WellButtonDefault = Style{
            BasedOn: WellDefault,
            HoverStyle: cardInteraction.HoverStyle,
            ActiveStyle: cardInteraction.ActiveStyle,
            FocusStyle: FocusStyle,
            DisabledStyle: cardInteraction.DisabledStyle
        }

        MutedTextDefault = Style{Color: MutedText, FontSize: CaptionFontSize}
        CaptionTextDefault = Style{Color: Text, FontSize: CaptionFontSize, FontWeight: LabelFontWeight}
        HeadingTextDefault = Style{Color: Text, FontSize: HeadingFontSize, FontWeight: HeadingFontWeight}

        ProgressTrackDefault = Style{
            Width: 160.0,
            Height: Spacing * 2.0,
            BorderRadius: Spacing,
            BackgroundColor: Border,
            Overflow: Overflow.Hidden,
        }

        EmptyStateDefault = Style{
            Width: Length.Percent(100.0),
            MinHeight: 200.0,
            Padding: PanelPadding,
            Gap: ControlGap,
            Color: Text,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }

        KbdCapDefault = Style{
            Padding: Edges(2.0, Spacing * 1.5),
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: ControlRadius / 2.0,
            BackgroundColor: Field,
            Color: Text,
            FontFamily: MonoFontFamily,
            FontSize: CaptionFontSize,
        }
        KbdPlainDefault = Style{Color: MutedText, FontFamily: MonoFontFamily, FontSize: CaptionFontSize,}

        DismissButtonDefault = Style{
            Width: ControlHeight,
            Height: ControlHeight,
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: ControlRadius,
            BackgroundColor: Color.Transparent,
            Color: Text,
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }

        AvatarDefault = Style{
            BackgroundColor: Panel,
            Color: Text,
            BorderColor: Border,
            FontSize: FontSize,
            FontWeight: LabelFontWeight,
            Overflow: Overflow.Hidden,
        }
        AvatarRingDefault = Style{
            BasedOn: AvatarDefault,
            BackgroundColor: Hover,
            BorderWidth: BorderWidth * 2.0,
            BorderColor: Panel,
        }

        SkeletonDefault = Style{BackgroundColor: Sunken, BorderRadius: ControlRadius,}

        ChipRemoveDefault = Style{
            Padding: 0.0,
            BorderWidth: 0.0,
            BackgroundColor: Color.Transparent,
            Color: Text,
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }

        badgePillDefaults = [5]Style
        badgeDotDefaults = [5]Style
        bannerFilledDefaults = [5]Style
        bannerRuleDefaults = [5]Style
        bannerInlineDefaults = [5]Style
        bannerBarDefaults = [5]Style
        chipDefaults = [5]Style
        chipSelectedDefaults = [5]Style
        progressFillDefaults = [5]Style

        let pillHeight = CaptionFontSize + Spacing * 2.0
        for index in 0 ... 5 {
            let tone = Tone(index)
            let fg = ToneColor(tone)
            let bg = ToneFill(tone)
            let border = tone == Tone.Neutral ? Border : fg
            let fillColor = tone == Tone.Neutral ? Accent : fg
            let selBg = tone == Tone.Danger ? DangerFill : Accent
            let selHover = tone == Tone.Danger ? Danger : AccentHover
            let selPressed = tone == Tone.Danger ? DangerFill : AccentPressed

            badgePillDefaults[index] = Style{
                Height: pillHeight,
                MinWidth: pillHeight,
                Padding: Edges(0.0, Spacing * 1.5),
                BorderRadius: pillHeight / 2.0,
                BackgroundColor: bg,
                Color: fg,
                FontSize: CaptionFontSize,
                FontWeight: LabelFontWeight,
                LineHeight: LineHeight,
            }
            badgeDotDefaults[index] = Style{
                Width: Spacing * 2.0,
                Height: Spacing * 2.0,
                BorderRadius: Spacing,
                BackgroundColor: fg,
            }
            bannerFilledDefaults[index] = Style{
                Width: Length.Percent(100.0),
                MinWidth: 0.0,
                MinHeight: ControlHeight,
                Padding: Edges(Spacing * 2.0, ControlPadding),
                Gap: ControlGap,
                BackgroundColor: bg,
                Color: Text,
                BorderWidth: BorderWidth,
                BorderColor: border,
                BorderRadius: ControlRadius,
                FontSize: FontSize,
                LineHeight: LineHeight,
            }
            bannerRuleDefaults[index] = Style{
                BasedOn: bannerFilledDefaults[index],
                BackgroundColor: Color.Transparent,
                BorderWidth: Edges(0.0, 0.0, 0.0, 3.0),
                BorderColor: border,
            }
            bannerInlineDefaults[index] = Style{
                Width: Length.Percent(100.0),
                MinWidth: 0.0,
                Gap: ControlGap,
                BackgroundColor: Color.Transparent,
                Color: Text,
                FontSize: FontSize,
                LineHeight: LineHeight,
            }
            bannerBarDefaults[index] = Style{
                Width: Length.Percent(100.0),
                MinWidth: 0.0,
                MinHeight: ControlHeight,
                Padding: Edges(Spacing * 2.0, PanelPadding),
                Gap: ControlGap,
                BackgroundColor: Panel,
                Color: Text,
                BorderWidth: BorderWidth,
                BorderColor: border,
                BorderRadius: PanelRadius,
                FontSize: FontSize,
                LineHeight: LineHeight,
            }
            chipDefaults[index] = Style{
                Height: ControlHeight,
                Padding: Edges(0.0, ControlPadding),
                Gap: ControlGap,
                BorderWidth: BorderWidth,
                BorderRadius: ControlRadius,
                BorderColor: tone == Tone.Neutral ? InputBorder : fg,
                BackgroundColor: bg,
                Color: fg,
                FontSize: CaptionFontSize,
                FontWeight: LabelFontWeight,
                LineHeight: LineHeight,
                HoverStyle: Style{BackgroundColor: Hover},
                ActiveStyle: Style{BackgroundColor: Pressed},
                FocusStyle: FocusStyle,
                DisabledStyle: Style{BackgroundColor: Sunken, Color: DisabledText, BorderColor: Border},
            }
            chipSelectedDefaults[index] = Style{
                BasedOn: chipDefaults[index],
                BackgroundColor: selBg,
                BorderColor: selBg,
                Color: OnAccent,
                HoverStyle: Style{BackgroundColor: selHover},
                ActiveStyle: Style{BackgroundColor: selPressed},
                DisabledStyle: Style{
                    BackgroundColor: selBg,
                    BorderColor: selBg,
                    Color: OnAccent,
                    Opacity: DisabledOpacity
                },
            }
            progressFillDefaults[index] = Style{
                Height: Length.Percent(100.0),
                BorderRadius: Spacing,
                BackgroundColor: fillColor,
            }
        }
    }

    internal func ToneColor(tone Tone) Color -> switch tone {
        case Tone.Info: Info
        case Tone.Success: Success
        case Tone.Warning: Warning
        case Tone.Danger: Danger
        default: Text
    }

    internal func ToneFill(tone Tone) Color -> switch tone {
        case Tone.Info: InfoFill
        case Tone.Success: SuccessFill
        case Tone.Warning: WarningFill
        case Tone.Danger: DangerQuiet
        default: Sunken
    }

    internal func StatusTone(state StatusState) Tone -> switch state {
        case StatusState.Running: Tone.Info
        case StatusState.Waiting: Tone.Warning
        case StatusState.Done: Tone.Success
        case StatusState.Failed: Tone.Danger
        default: Tone.Neutral
    }

    internal func SoftToneClass(tone Tone) string? -> switch tone {
        case Tone.Info: "info"
        case Tone.Success: "success"
        case Tone.Warning: "warning"
        default: nil
    }

    internal func BadgePillDefault(tone Tone) Style -> badgePillDefaults[int32(tone)]

    internal func BadgeDotDefault(tone Tone) Style -> badgeDotDefaults[int32(tone)]

    internal func BannerFilledDefault(tone Tone) Style -> bannerFilledDefaults[int32(tone)]

    internal func BannerRuleDefault(tone Tone) Style -> bannerRuleDefaults[int32(tone)]

    internal func BannerInlineDefault(tone Tone) Style -> bannerInlineDefaults[int32(tone)]

    internal func BannerBarDefault(tone Tone) Style -> bannerBarDefaults[int32(tone)]

    internal func ChipDefault(tone Tone, selected bool) Style ->
    selected ? chipSelectedDefaults[int32(tone)] : chipDefaults[int32(tone)]

    internal func ProgressFillDefault(tone Tone) Style -> progressFillDefaults[int32(tone)]

    shared {
        private func resolveIsDark(source Theme?) bool {
            guard let theme = source else {
                return false
            }
            if let frame = theme.FrameTheme {
                return frame == SystemTheme.Dark
            }
            if let bg = theme.BackgroundColor, let fg = theme.Color {
                let bgLum = float64(bg.R) * 0.2126 + float64(bg.G) * 0.7152 + float64(bg.B) * 0.0722
                let fgLum = float64(fg.R) * 0.2126 + float64(fg.G) * 0.7152 + float64(fg.B) * 0.0722
                return fgLum > bgLum
            }
            return false
        }
    }
}

internal shared class WidgetStyles {
    private let cache ConditionalWeakTable[Theme, WidgetTokens] = ConditionalWeakTable[Theme, WidgetTokens]()
    private let fallback WidgetTokens = WidgetTokens(nil)

    internal func Read() WidgetTokens {
        guard let active = Theme.Read() else {
            return fallback
        }
        return cache.GetValue(active, (theme Theme) -> WidgetTokens(theme))
    }

    internal func MergeClass(primary string?, secondary string?) string? {
        if String.IsNullOrWhiteSpace(primary) {
            return String.IsNullOrWhiteSpace(secondary) ? nil : secondary
        }
        if String.IsNullOrWhiteSpace(secondary) {
            return primary
        }
        return "${primary} ${secondary}"
    }

    internal func MergeClasses(first string?, second string?, third string?) string? ->
    MergeClass(MergeClass(first, second), third)
}
