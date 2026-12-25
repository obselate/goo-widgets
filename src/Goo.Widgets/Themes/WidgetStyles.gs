package Goo.Widgets

import Goo
import System
import System.Runtime.CompilerServices

internal class WidgetTokens {
    internal let IsDark bool
    internal let RightToLeft bool
    internal let Canvas Color
    internal let Panel Color
    internal let Raised Color
    internal let Overlay Color
    internal let Field Color
    internal let Sunken Color
    internal let Hover Color
    internal let RowHover Color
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
    internal let Link Color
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
    internal let StepperRootDefault Style
    internal let FormFieldDefault Style
    internal let FieldLabelDefault Style
    internal let ErrorTextDefault Style
    internal let InvalidFieldOverride Style
    internal let FieldAddonDefault Style
    internal let FieldInlineButtonDefault Style
    internal let FieldInlineButtonLayout Style
    internal let SpinStepButtonDefault Style
    internal let SpinStepButtonLayout Style
    internal let SuggestionListDefault Style
    internal let SuggestionRowDefault Style
    internal let SuggestionRowLayout Style
    internal let SearchListRootDefault Style
    internal let Scrim Color
    internal let ScrimlessTheme Theme?
    internal let ModalPortalDefault Style
    internal let OverlaySurfaceDefault Style
    internal let TooltipBubbleDefault Style
    internal let DrawerSurfaceDefault Style
    internal let AppBarDefault Style
    internal let StatusBarDefault Style
    internal let StatusBarItemDefault Style
    internal let StatusBarItemLayout Style
    internal let DisclosureRootDefault Style
    internal let DisclosureContentDefault Style
    internal let ToastStackDefault Style
    internal let MenuPanelDefault Style
    internal let MenuSeparatorDefault Style
    internal let TabCloseButtonDefault Style
    internal let TabCloseButtonLayout Style
    internal let BreadcrumbRootDefault Style
    internal let BreadcrumbLinkDefault Style
    internal let BreadcrumbLinkLayout Style
    internal let CommandPaletteSurfaceDefault Style
    internal let CommandGroupHeaderDefault Style
    internal let WindowChromeDefault Style
    internal let WindowCaptionButtonLayout Style
    internal let ComboPopupDefault Style
    internal let CalendarRootDefault Style
    internal let CalendarWeekdayDefault Style
    internal let ColorPickerRootDefault Style
    internal let ColorWheelDefault Style
    internal let ColorMarkerDefault Style
    internal let ColorSwatchDefault Style
    internal let ListViewRootDefault Style
    internal let ListViewSectionHeaderDefault Style
    internal let TreeViewRootDefault Style
    internal let DataGridRootDefault Style
    internal let DataGridHeaderRowDefault Style
    internal let DataGridHeaderCellDefault Style
    internal let DataGridCellDefault Style
    internal let DataGridResizeHandleDefault Style

    private let badgePillDefaults[]Style
    private let badgeSolidDefaults[]Style
    private let badgeDotDefaults[]Style
    private let badgeAnchoredDotDefaults[]Style
    private let bannerFilledDefaults[]Style
    private let bannerRuleDefaults[]Style
    private let bannerInlineDefaults[]Style
    private let bannerBarDefaults[]Style
    private let chipDefaults[]Style
    private let chipSelectedDefaults[]Style
    private let progressFillDefaults[]Style
    private let actionButtonDefaults[]Style
    private let actionButtonPressedDefaults[]Style
    private let buttonDensityLayouts[]Style
    private let iconButtonDefaults[]Style
    private let iconButtonActiveDefaults[]Style
    private let iconButtonLayouts[]Style
    private let iconButtonNoShadowLayouts[]Style
    private let choiceRowDefaults[]Style
    private let choiceRowLayouts[]Style
    private let choiceCardDefaults[]Style
    private let choiceCardLayouts[]Style
    private let checkboxIndicatorDefaults[]Style
    private let radioIndicatorDefaults[]Style
    private let radioDotDefaults[]Style
    private let switchTrackDefaults[]Style
    private let switchThumbDefaults[]Style
    private let groupDefaults[]Style
    private let segmentedGroupDefaults[]Style
    private let toggleItemDefaults[]Style
    private let toggleItemActiveDefaults[]Style
    private let toggleItemLayouts[]Style
    private let stepperPillDefaults[]Style
    private let ratingRootDefaults[]Style
    private let textEntryDefaults[]Style
    private let entryDensityLayouts[]Style
    private let embeddedEntryResets[]Style
    private let fieldFrameDefaults[]Style
    private let textAreaEditorDefaults[]Style
    private let tokenFrameDefaults[]Style
    private let tokenChipLayouts[]Style
    private let searchListRowDefaults[]Style
    private let searchListRowLayouts[]Style
    private let sliderRootDefaults[]Style
    private let sliderTrackDefaults[]Style
    private let sliderFillDefaults[]Style
    private let sliderThumbDefaults[]Style
    private let dialogSurfaceDefaults[]Style
    private let listRowDefaults[]Style
    private let listRowLayouts[]Style
    private let disclosureHeaderDefaults[]Style
    private let disclosureHeaderLayouts[]Style
    private let splitDividerDefaults[]Style
    private let toastCardDefaults[]Style
    private let menuItemDefaults[]Style
    private let menuItemLayouts[]Style
    private let tabBarRootDefaults[]Style
    private let tabItemDefaults[]Style
    private let tabItemLayouts[]Style
    private let navRailRootDefaults[]Style
    private let navRailItemDefaults[]Style
    private let navRailItemLayouts[]Style
    private let commandRowDefaults[]Style
    private let commandRowLayouts[]Style
    private let windowCaptionButtonDefaults[]Style
    private let comboTriggerDefaults[]Style
    private let calendarDayDefaults[]Style
    private let calendarDayLayouts[]Style
    private let timeSegmentDefaults[]Style
    private let treeRowDefaults[]Style
    private let treeRowLayouts[]Style
    private let dataGridHeaderCellLayouts[]Style
    private let dataGridRowDefaults[]Style
    private let dataGridCellLayouts[]Style

    internal init(source Theme?) {
        let dark = resolveIsDark(source)
        IsDark = dark
        RightToLeft = source?.Direction == Direction.RightToLeft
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
        RowHover = Color.Lerp(Panel, Hover, 0.45)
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
        Link = source?.GetColor("link", Accent) ?? Accent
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
        StepperRootDefault = Style{Width: Length.Percent(100.0), Gap: ControlGap, LineHeight: LineHeight,}
        FormFieldDefault = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Gap: Spacing * 1.5,
            LineHeight: LineHeight,
        }
        FieldLabelDefault = Style{Color: Text, FontSize: CaptionFontSize, FontWeight: LabelFontWeight,}
        ErrorTextDefault = Style{Color: Danger, FontSize: CaptionFontSize, FontWeight: LabelFontWeight,}
        InvalidFieldOverride = Style{
            BorderColor: Danger,
            HoverStyle: Style{BorderColor: Danger},
            ActiveStyle: Style{BorderColor: Danger},
        }
        FieldAddonDefault = Style{
            Height: Length.Percent(100.0),
            Padding: Edges(0.0, ControlPadding),
            BackgroundColor: Sunken,
            Color: MutedText,
            FontSize: CaptionFontSize,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            FlexShrink: 0.0,
        }
        FieldInlineButtonDefault = Style{
            Width: ControlHeight - 4.0,
            Height: Length.Percent(100.0),
            MinWidth: 0.0,
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BackgroundColor: Color.Transparent,
            Color: MutedText,
            BoxShadows: []BoxShadow{},
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            HoverStyle: Style{BackgroundColor: Hover, Color: Text},
            ActiveStyle: Style{BackgroundColor: Pressed, Color: Text},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        FieldInlineButtonLayout = Style{
            Width: ControlHeight - 4.0,
            Height: Length.Percent(100.0),
            MinWidth: 0.0,
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BoxShadows: []BoxShadow{},
        }
        SpinStepButtonDefault = Style{
            Width: 26.0,
            Height: Length.Percent(50.0),
            MinWidth: 0.0,
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BackgroundColor: Color.Transparent,
            Color: MutedText,
            BoxShadows: []BoxShadow{},
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            HoverStyle: Style{BackgroundColor: Hover, Color: Text},
            ActiveStyle: Style{BackgroundColor: Pressed, Color: Text},
            FocusStyle: Style{
                OutlineWidth: Math.Max(1.0, FocusRingWidth),
                OutlineColor: Focus,
                OutlineOffset: -FocusRingWidth
            },
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        SpinStepButtonLayout = Style{
            Width: 26.0,
            Height: Length.Percent(50.0),
            MinWidth: 0.0,
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BoxShadows: []BoxShadow{},
        }
        SuggestionListDefault = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            BackgroundColor: Overlay,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: ControlRadius,
            Overflow: Overflow.Hidden,
        }
        SuggestionRowDefault = Style{
            Width: Length.Percent(100.0),
            Height: ControlHeight,
            MinWidth: 0.0,
            Padding: Edges(0.0, ControlPadding),
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BackgroundColor: Color.Transparent,
            Color: Text,
            FontSize: FontSize,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Start,
            BoxShadows: []BoxShadow{},
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: Style{
                OutlineWidth: Math.Max(1.0, FocusRingWidth),
                OutlineColor: Focus,
                OutlineOffset: -FocusRingWidth
            },
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        SuggestionRowLayout = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Padding: Edges(0.0, ControlPadding),
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            JustifyContent: JustifyContent.Start,
            BoxShadows: []BoxShadow{},
        }
        SearchListRootDefault = Style{
            Width: 280.0,
            Height: 240.0,
            MinWidth: 0.0,
            MinHeight: 0.0,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            Overflow: Overflow.Hidden,
            LineHeight: LineHeight,
        }

        badgePillDefaults = [5]Style
        badgeSolidDefaults = [5]Style
        badgeDotDefaults = [5]Style
        badgeAnchoredDotDefaults = [5]Style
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
            badgeSolidDefaults[index] = Style{
                Height: 18.0,
                MinWidth: 18.0,
                Padding: Edges(0.0, 5.0),
                BorderRadius: 9.0,
                BorderWidth: Math.Max(1.5, BorderWidth * 2.0),
                BorderColor: Panel,
                BackgroundColor: fillColor,
                Color: OnAccent,
                FontSize: 11.0,
                FontWeight: 600,
                LineHeight: 1.0,
            }
            badgeDotDefaults[index] = Style{
                Width: Spacing * 2.0,
                Height: Spacing * 2.0,
                BorderRadius: Spacing,
                BackgroundColor: fg,
            }
            badgeAnchoredDotDefaults[index] = Style{
                Width: 10.0,
                Height: 10.0,
                BorderRadius: 5.0,
                BorderWidth: Math.Max(1.5, BorderWidth * 2.0),
                BorderColor: Panel,
                BackgroundColor: fillColor,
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

        actionButtonDefaults = [7]Style
        actionButtonPressedDefaults = [7]Style
        iconButtonDefaults = [7]Style
        iconButtonActiveDefaults = [7]Style
        let baseButton = Style{
            Height: ControlHeight,
            Padding: Edges(0.0, ControlPadding),
            Gap: ControlGap,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            BackgroundColor: Raised,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: InputBorder,
            BorderRadius: ControlRadius,
            FontSize: FontSize,
            FontWeight: LabelFontWeight,
            LineHeight: LineHeight,
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Panel, Color: DisabledText, Opacity: DisabledOpacity},
        }
        actionButtonDefaults[0] = baseButton
        actionButtonDefaults[1] = Style{
            BasedOn: baseButton,
            BackgroundColor: Accent,
            BorderColor: Accent,
            Color: OnAccent,
            HoverStyle: Style{BackgroundColor: AccentHover},
            ActiveStyle: Style{BackgroundColor: AccentPressed},
            DisabledStyle: Style{
                BackgroundColor: Accent,
                BorderColor: Accent,
                Color: OnAccent,
                Opacity: DisabledOpacity
            },
        }
        actionButtonDefaults[2] = Style{
            BasedOn: baseButton,
            BackgroundColor: Color.Transparent,
            BorderColor: InputBorder,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText, Opacity: DisabledOpacity},
        }
        actionButtonDefaults[3] = Style{
            BasedOn: baseButton,
            BackgroundColor: Color.Transparent,
            BorderColor: Color.Transparent,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText, Opacity: DisabledOpacity},
        }
        actionButtonDefaults[4] = Style{BasedOn: baseButton, BackgroundColor: Sunken, BorderColor: Color.Transparent,}
        actionButtonDefaults[5] = Style{
            BasedOn: baseButton,
            BackgroundColor: Color.Transparent,
            BorderColor: Color.Transparent,
            Color: Link,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText, Opacity: DisabledOpacity},
        }
        actionButtonDefaults[6] = Style{
            BasedOn: baseButton,
            BackgroundColor: DangerFill,
            BorderColor: DangerFill,
            Color: OnAccent,
            HoverStyle: Style{BackgroundColor: Danger},
            ActiveStyle: Style{BackgroundColor: DangerFill},
            DisabledStyle: Style{
                BackgroundColor: DangerFill,
                BorderColor: DangerFill,
                Color: OnAccent,
                Opacity: DisabledOpacity
            },
        }
        for i in 0 ... 7 {
            let isSolid = i == 1 || i == 6
            actionButtonPressedDefaults[i] = isSolid
            ? actionButtonDefaults[i]
            : Style{
                BasedOn: actionButtonDefaults[i],
                BackgroundColor: Active,
                BorderColor: Accent,
                Color: Text,
                HoverStyle: Style{BackgroundColor: Active},
                ActiveStyle: Style{BackgroundColor: Active},
            }
            iconButtonDefaults[i] = Style{
                BasedOn: actionButtonDefaults[i],
                Width: ControlHeight,
                Height: ControlHeight,
                MinWidth: 0.0,
                Padding: 0.0,
            }
            iconButtonActiveDefaults[i] = Style{
                BasedOn: actionButtonPressedDefaults[i],
                Width: ControlHeight,
                Height: ControlHeight,
                MinWidth: 0.0,
                Padding: 0.0,
            }
        }

        buttonDensityLayouts = [4]Style
        iconButtonLayouts = [4]Style
        iconButtonNoShadowLayouts = [4]Style
        choiceRowDefaults = [8]Style
        choiceRowLayouts = [8]Style
        choiceCardLayouts = [4]Style
        ratingRootDefaults = [4]Style
        for d in 0 ... 4 {
            let density = Density(d)
            let h = ControlHeightFor(density)
            let p = ControlPaddingFor(density)
            buttonDensityLayouts[d] = Style{Height: h, Padding: Edges(0.0, p)}
            iconButtonLayouts[d] = Style{Width: h, Height: h, MinWidth: 0.0, Padding: 0.0}
            iconButtonNoShadowLayouts[d] = Style{
                Width: h,
                Height: h,
                MinWidth: 0.0,
                Padding: 0.0,
                BoxShadows: []BoxShadow{},
            }
            choiceCardLayouts[d] = Style{
                Height: Length.Auto,
                MinHeight: h,
                MinWidth: 0.0,
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Start,
                Gap: ControlGap,
            }
            ratingRootDefaults[d] = Style{
                Height: h,
                MinWidth: 0.0,
                BorderRadius: ControlRadius,
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Center,
                FocusStyle: FocusStyle,
            }
            for labeled in 0 ... 2 {
                let hasLabel = labeled == 1
                let idx = d * 2 + labeled
                let rowStyle = Style{
                    Width: hasLabel ? Length.Auto : Length.Px(h),
                    Height: hasLabel ? Length.Auto : Length.Px(h),
                    MinWidth: 0.0,
                    MinHeight: h,
                    Padding: hasLabel ? Edges(Spacing, Spacing * 2.0) : Edges(0.0),
                    Gap: ControlGap,
                    FlexDirection: FlexDirection.Row,
                    AlignItems: AlignItems.Center,
                    JustifyContent: hasLabel ? JustifyContent.Start : JustifyContent.Center,
                    BackgroundColor: Color.Transparent,
                    BorderWidth: 0.0,
                    BorderColor: Color.Transparent,
                    BorderRadius: ControlRadius,
                    Color: Text,
                    FontSize: FontSize,
                    LineHeight: LineHeight,
                    BoxShadows: []BoxShadow{},
                    HoverStyle: Style{BackgroundColor: Color.Transparent},
                    ActiveStyle: Style{BackgroundColor: Color.Transparent},
                    FocusStyle: FocusStyle,
                    DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
                }
                choiceRowDefaults[idx] = rowStyle
                choiceRowLayouts[idx] = rowStyle
            }
        }

        choiceCardDefaults = [2]Style
        choiceCardDefaults[0] = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Padding: ControlPadding,
            Gap: ControlGap,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Start,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            FontSize: FontSize,
            LineHeight: LineHeight,
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Panel, Color: DisabledText, Opacity: DisabledOpacity},
        }
        choiceCardDefaults[1] = Style{
            BasedOn: choiceCardDefaults[0],
            BackgroundColor: Active,
            BorderColor: Accent,
            HoverStyle: Style{BackgroundColor: Active},
            ActiveStyle: Style{BackgroundColor: Active},
        }

        let boxSize = Spacing * 4.5
        let radioBorder = Math.Max(1.0, Math.Round(BorderWidth))
        let radioOuter = Math.Max(16.0, Math.Round((Spacing * 4.5) / 2.0) * 2.0)
        let radioInner = radioOuter - radioBorder * 2.0
        let radioDotSize = Math.Max(6.0, Math.Round((radioInner * 0.5) / 2.0) * 2.0)
        checkboxIndicatorDefaults = [4]Style
        radioIndicatorDefaults = [4]Style
        switchTrackDefaults = [4]Style
        switchThumbDefaults = [4]Style
        for activeBit in 0 ... 2 {
            let active = activeBit == 1
            for disabledBit in 0 ... 2 {
                let disabled = disabledBit == 1
                let idx = activeBit * 2 + disabledBit
                checkboxIndicatorDefaults[idx] = Style{
                    Width: boxSize,
                    Height: boxSize,
                    FlexShrink: 0.0,
                    BorderWidth: BorderWidth,
                    BorderRadius: Math.Max(3.0, ControlRadius * 0.5),
                    BorderColor: disabled ? Border : (active ? Accent : InputBorder),
                    BackgroundColor: disabled ? Sunken : (active ? Accent : Field),
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                }
                radioIndicatorDefaults[idx] = Style{
                    Width: radioOuter,
                    Height: radioOuter,
                    FlexShrink: 0.0,
                    BorderWidth: radioBorder,
                    BorderRadius: radioOuter * 0.5,
                    BorderColor: disabled ? Border : (active ? Accent : InputBorder),
                    BackgroundColor: disabled ? Sunken : Field,
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                }
                switchTrackDefaults[idx] = Style{
                    Width: 40.0,
                    Height: 22.0,
                    Padding: 2.0,
                    FlexShrink: 0.0,
                    BorderWidth: BorderWidth,
                    BorderRadius: 11.0,
                    BorderColor: disabled ? Border : (active ? Accent : InputBorder),
                    BackgroundColor: disabled ? Sunken : (active ? Accent : Panel),
                    FlexDirection: FlexDirection.Row,
                    AlignItems: AlignItems.Center,
                    FocusStyle: FocusStyle,
                }
                switchThumbDefaults[idx] = Style{
                    Width: 16.0,
                    Height: 16.0,
                    BorderRadius: 8.0,
                    BackgroundColor: disabled ? DisabledText : (active ? OnAccent : Text),
                }
            }
        }

        radioDotDefaults = [2]Style
        radioDotDefaults[0] = Style{
            Width: radioDotSize,
            Height: radioDotSize,
            BorderRadius: radioDotSize * 0.5,
            BackgroundColor: Accent,
        }
        radioDotDefaults[1] = Style{
            Width: radioDotSize,
            Height: radioDotSize,
            BorderRadius: radioDotSize * 0.5,
            BackgroundColor: DisabledText,
        }

        groupDefaults = [2]Style
        groupDefaults[0] = Style{Gap: ControlGap, FlexDirection: FlexDirection.Row}
        groupDefaults[1] = Style{Gap: ControlGap, FlexDirection: FlexDirection.Column}

        segmentedGroupDefaults = [2]Style
        segmentedGroupDefaults[0] = Style{
            Gap: 2.0,
            Padding: Spacing * 0.75,
            BorderRadius: ControlRadius,
            BackgroundColor: Sunken,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            FlexDirection: FlexDirection.Row,
        }
        segmentedGroupDefaults[1] = Style{BasedOn: segmentedGroupDefaults[0], FlexDirection: FlexDirection.Column,}

        toggleItemDefaults = [3]Style
        toggleItemActiveDefaults = [3]Style
        for v in 0 ... 3 {
            let isChips = v == 2
            let isSegmented = v == 0
            toggleItemDefaults[v] = Style{
                BasedOn: baseButton,
                BackgroundColor: Color.Transparent,
                BorderWidth: isChips ? BorderWidth : 0.0,
                BorderColor: isChips ? InputBorder : Color.Transparent,
                BorderRadius: isChips ? ControlHeight * 0.5 : ControlRadius,
                Color: MutedText,
                BoxShadows: []BoxShadow{},
            }
            toggleItemActiveDefaults[v] = Style{
                BasedOn: toggleItemDefaults[v],
                BackgroundColor: isSegmented ? Raised : Active,
                BorderWidth: isSegmented || isChips ? BorderWidth : 0.0,
                BorderColor: isSegmented ? Border : Accent,
                Color: Text,
                HoverStyle: Style{BackgroundColor: isSegmented ? Raised : Active},
                ActiveStyle: Style{BackgroundColor: isSegmented ? Raised : Active},
            }
        }

        toggleItemLayouts = [24]Style
        for v in 0 ... 3 {
            let isChips = v == 2
            for s in 0 ... 2 {
                let stretch = s == 1
                for d in 0 ... 4 {
                    let density = Density(d)
                    let h = ControlHeightFor(density)
                    let p = ControlPaddingFor(density)
                    let idx = (v * 2 + s) * 4 + d
                    toggleItemLayouts[idx] = Style{
                        Height: h,
                        MinWidth: 0.0,
                        Padding: Edges(0.0, p),
                        FlexGrow: stretch ? 1.0 : 0.0,
                        FlexShrink: 1.0,
                        BorderRadius: isChips ? h * 0.5 : ControlRadius,
                        BoxShadows: []BoxShadow{},
                    }
                }
            }
        }

        stepperPillDefaults = [15]Style
        for t in 0 ... 5 {
            let tone = Tone(t)
            let activeBg = tone == Tone.Neutral ? Accent : (tone == Tone.Danger ? DangerFill : ToneColor(tone))
            let completedBg = tone == Tone.Neutral ? Active : ToneFill(tone)
            let completedFg = tone == Tone.Neutral ? Accent : ToneColor(tone)
            stepperPillDefaults[t * 3 + 0] = Style{
                Width: Length.Percent(100.0),
                Height: ControlHeight,
                MinWidth: 0.0,
                Padding: Edges(0.0, ControlPadding),
                BorderRadius: ControlRadius,
                BorderWidth: BorderWidth,
                BorderColor: Border,
                BackgroundColor: Panel,
                Color: MutedText,
                FontSize: CaptionFontSize,
                FontWeight: LabelFontWeight,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                FocusStyle: FocusStyle,
                DisabledStyle: Style{BackgroundColor: Sunken, Color: DisabledText, Opacity: DisabledOpacity},
            }
            stepperPillDefaults[t * 3 + 1] = Style{
                BasedOn: stepperPillDefaults[t * 3 + 0],
                BackgroundColor: activeBg,
                BorderColor: activeBg,
                Color: OnAccent,
                HoverStyle: Style{BackgroundColor: activeBg},
                ActiveStyle: Style{BackgroundColor: activeBg},
            }
            stepperPillDefaults[t * 3 + 2] = Style{
                BasedOn: stepperPillDefaults[t * 3 + 0],
                BackgroundColor: completedBg,
                BorderColor: completedFg,
                Color: completedFg,
                HoverStyle: Style{BackgroundColor: Hover},
                ActiveStyle: Style{BackgroundColor: Pressed},
            }
        }

        textEntryDefaults = [2]Style
        textAreaEditorDefaults = [2]Style
        for inv in 0 ... 2 {
            let isInv = inv == 1
            textEntryDefaults[inv] = Style{
                Width: Length.Percent(100.0),
                MinWidth: 0.0,
                Height: ControlHeight,
                Padding: Edges(0.0, ControlPadding),
                BackgroundColor: Field,
                Color: Text,
                PlaceholderColor: MutedText,
                SelectionColor: Accent.WithOpacity(0.28),
                CaretColor: Accent,
                BorderWidth: BorderWidth,
                BorderColor: isInv ? Danger : InputBorder,
                BorderRadius: ControlRadius,
                FontSize: FontSize,
                HoverStyle: Style{BorderColor: isInv ? Danger : Text},
                FocusStyle: FocusStyle,
                DisabledStyle: Style{BackgroundColor: Sunken, Color: DisabledText, BorderColor: Border},
            }
            textAreaEditorDefaults[inv] = Style{
                Width: Length.Percent(100.0),
                MinWidth: 0.0,
                Padding: ControlPadding,
                BackgroundColor: Field,
                Color: Text,
                PlaceholderColor: MutedText,
                SelectionColor: Accent.WithOpacity(0.28),
                CaretColor: Accent,
                BorderWidth: BorderWidth,
                BorderColor: isInv ? Danger : InputBorder,
                BorderRadius: ControlRadius,
                FontSize: FontSize,
                LineHeight: LineHeight,
                HoverStyle: Style{BorderColor: isInv ? Danger : Text},
                FocusStyle: Style{
                    OutlineWidth: Math.Max(1.0, FocusRingWidth),
                    OutlineColor: Focus,
                    OutlineOffset: -FocusRingWidth
                },
                DisabledStyle: Style{BackgroundColor: Sunken, Color: DisabledText, BorderColor: Border},
            }
        }

        entryDensityLayouts = [4]Style
        embeddedEntryResets = [4]Style
        tokenChipLayouts = [4]Style
        searchListRowLayouts = [4]Style
        sliderRootDefaults = [8]Style
        for d in 0 ... 4 {
            let density = Density(d)
            let h = ControlHeightFor(density)
            let p = ControlPaddingFor(density)
            entryDensityLayouts[d] = Style{Height: h, Padding: Edges(0.0, p)}
            embeddedEntryResets[d] = Style{
                Width: Length.Auto,
                Height: Length.Percent(100.0),
                MinWidth: 0.0,
                FlexGrow: 1.0,
                Padding: Edges(0.0, p),
                BackgroundColor: Color.Transparent,
                BorderWidth: 0.0,
                BorderColor: Color.Transparent,
                BorderRadius: 0.0,
                BoxShadows: []BoxShadow{},
                HoverStyle: Style{BackgroundColor: Color.Transparent, BorderColor: Color.Transparent},
                ActiveStyle: Style{BackgroundColor: Color.Transparent, BorderColor: Color.Transparent},
                FocusStyle: Style{OutlineWidth: 0.0},
                DisabledStyle: Style{
                    BackgroundColor: Color.Transparent,
                    BorderWidth: 0.0,
                    BorderColor: Color.Transparent,
                    Color: DisabledText,
                },
            }
            let chipHeight = Math.Max(20.0, h - 8.0)
            tokenChipLayouts[d] = Style{
                Height: chipHeight,
                Padding: Edges(0.0, Spacing * 2.0),
                BorderRadius: chipHeight * 0.5,
            }
            searchListRowLayouts[d] = Style{
                Width: Length.Percent(100.0),
                Height: h,
                MinWidth: 0.0,
                Padding: Edges(0.0, p),
                BorderWidth: 0.0,
                BorderRadius: 0.0,
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Start,
                Gap: ControlGap,
                BoxShadows: []BoxShadow{},
            }
            sliderRootDefaults[d * 2 + 0] = Style{
                Width: Length.Percent(100.0),
                Height: h,
                MinWidth: 0.0,
                FlexShrink: 0.0,
                BorderRadius: ControlRadius,
                BackgroundColor: Color.Transparent,
                FocusStyle: FocusStyle,
            }
            sliderRootDefaults[d * 2 + 1] = Style{
                Width: Math.Max(20.0, Spacing * 5.0),
                Height: 160.0,
                MinWidth: 0.0,
                FlexShrink: 0.0,
                BorderRadius: ControlRadius,
                BackgroundColor: Color.Transparent,
                FocusStyle: FocusStyle,
            }
        }

        fieldFrameDefaults = [8]Style
        tokenFrameDefaults = [8]Style
        for f in 0 ... 2 {
            let focused = f == 1
            for inv in 0 ... 2 {
                let isInv = inv == 1
                for dis in 0 ... 2 {
                    let disabled = dis == 1
                    let idx = (f * 2 + inv) * 2 + dis
                    let borderColor = disabled ? Border : (isInv ? Danger : InputBorder)
                    let bg = disabled ? Sunken : Field
                    fieldFrameDefaults[idx] = Style{
                        Width: Length.Percent(100.0),
                        MinWidth: 0.0,
                        Height: ControlHeight,
                        FlexDirection: FlexDirection.Row,
                        AlignItems: AlignItems.Center,
                        BackgroundColor: bg,
                        BorderWidth: BorderWidth,
                        BorderColor: borderColor,
                        BorderRadius: ControlRadius,
                        OutlineWidth: focused && !disabled ? Math.Max(1.0, FocusRingWidth) : 0.0,
                        OutlineColor: Focus,
                        OutlineOffset: FocusRingOffset,
                        Overflow: Overflow.Hidden,
                        HoverStyle: disabled ? Style{} : Style{BorderColor: isInv ? Danger : Text},
                    }
                    tokenFrameDefaults[idx] = Style{
                        Width: Length.Percent(100.0),
                        MinWidth: 0.0,
                        MinHeight: ControlHeight,
                        Padding: Spacing,
                        Gap: Spacing,
                        FlexDirection: FlexDirection.Row,
                        FlexWrap: FlexWrap.Wrap,
                        AlignItems: AlignItems.Center,
                        BackgroundColor: bg,
                        BorderWidth: BorderWidth,
                        BorderColor: borderColor,
                        BorderRadius: ControlRadius,
                        OutlineWidth: focused && !disabled ? Math.Max(1.0, FocusRingWidth) : 0.0,
                        OutlineColor: Focus,
                        OutlineOffset: FocusRingOffset,
                    }
                }
            }
        }

        searchListRowDefaults = [2]Style
        searchListRowDefaults[0] = Style{
            Width: Length.Percent(100.0),
            Height: ControlHeight,
            MinWidth: 0.0,
            Padding: Edges(0.0, ControlPadding),
            Gap: ControlGap,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BackgroundColor: Color.Transparent,
            Color: Text,
            FontSize: FontSize,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Start,
            BoxShadows: []BoxShadow{},
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: Style{
                OutlineWidth: Math.Max(1.0, FocusRingWidth),
                OutlineColor: Focus,
                OutlineOffset: -FocusRingWidth
            },
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        searchListRowDefaults[1] = Style{
            BasedOn: searchListRowDefaults[0],
            BackgroundColor: Active,
            Color: Text,
            HoverStyle: Style{BackgroundColor: Active},
            ActiveStyle: Style{BackgroundColor: Active},
        }

        let trackThickness = Math.Max(4.0, Spacing * 1.5)
        let thumbDiameter = Math.Max(16.0, Spacing * 4.5)
        sliderTrackDefaults = [2]Style
        sliderTrackDefaults[0] = Style{
            Height: trackThickness,
            BorderRadius: trackThickness * 0.5,
            BackgroundColor: Border,
        }
        sliderTrackDefaults[1] = Style{
            Width: trackThickness,
            BorderRadius: trackThickness * 0.5,
            BackgroundColor: Border,
        }

        sliderFillDefaults = [10]Style
        sliderThumbDefaults = [10]Style
        for t in 0 ... 5 {
            let tone = Tone(t)
            let accent = tone == Tone.Neutral ? Accent : (tone == Tone.Danger ? DangerFill : ToneColor(tone))
            for dis in 0 ... 2 {
                let disabled = dis == 1
                let idx = t * 2 + dis
                let activeColor = disabled ? DisabledText : accent
                sliderFillDefaults[idx] = Style{BorderRadius: trackThickness * 0.5, BackgroundColor: activeColor,}
                sliderThumbDefaults[idx] = Style{
                    Width: thumbDiameter,
                    Height: thumbDiameter,
                    BorderRadius: thumbDiameter * 0.5,
                    BorderWidth: BorderWidth * 2.0,
                    BorderColor: OnAccent,
                    BackgroundColor: activeColor,
                }
            }
        }

        Scrim = source?.Portal?.Scrim ?? Color.Rgba(0, 0, 0, dark ? 140 : 100)
        if let activeTheme = source {
            if activeTheme.Portal?.Scrim != nil {
                let copy = Theme(activeTheme)
                copy.Portal = Style.None
                copy.BackgroundColor = Color.Transparent
                ScrimlessTheme = copy
            } else {
                ScrimlessTheme = nil
            }
        } else {
            ScrimlessTheme = nil
        }

        ModalPortalDefault = Style{
            Width: Length.Percent(100.0),
            Height: Length.Percent(100.0),
            Scrim: Scrim,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            Padding: PanelPadding,
        }
        OverlaySurfaceDefault = Style{
            BackgroundColor: Overlay,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        TooltipBubbleDefault = Style{
            Padding: Edges(Spacing, Spacing * 2.0),
            BackgroundColor: Overlay,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: ControlRadius,
            FontSize: CaptionFontSize,
            LineHeight: LineHeight,
        }
        DrawerSurfaceDefault = Style{
            Width: 320.0,
            Height: Length.Percent(100.0),
            Padding: PanelPadding,
            Gap: ControlGap,
            BackgroundColor: Panel,
            Color: Text,
            BorderColor: Border,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        AppBarDefault = Style{
            Width: Length.Percent(100.0),
            Height: Spacing * 14.0,
            MinWidth: 0.0,
            Padding: Edges(0.0, PanelPadding),
            Gap: ControlGap,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: Edges(0.0, 0.0, BorderWidth, 0.0),
            BorderColor: Border,
            AlignItems: AlignItems.Center,
            Overflow: Overflow.Hidden,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        StatusBarDefault = Style{
            Width: Length.Percent(100.0),
            Height: Math.Max(24.0, Spacing * 6.5),
            MinWidth: 0.0,
            Padding: Edges(0.0, ControlGap),
            Gap: ControlGap,
            BackgroundColor: Panel,
            Color: MutedText,
            BorderWidth: Edges(BorderWidth, 0.0, 0.0, 0.0),
            BorderColor: Border,
            AlignItems: AlignItems.Center,
            Overflow: Overflow.Hidden,
            FontSize: CaptionFontSize,
            LineHeight: LineHeight,
        }
        StatusBarItemDefault = Style{
            Height: Math.Max(20.0, Spacing * 5.5),
            MinWidth: 0.0,
            Padding: Edges(0.0, Spacing * 1.5),
            Gap: Spacing,
            BorderWidth: 0.0,
            BorderRadius: ControlRadius * 0.5,
            BackgroundColor: Color.Transparent,
            Color: MutedText,
            FontSize: CaptionFontSize,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            BoxShadows: []BoxShadow{},
            HoverStyle: Style{BackgroundColor: Hover, Color: Text},
            ActiveStyle: Style{BackgroundColor: Pressed, Color: Text},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        StatusBarItemLayout = Style{
            Height: Math.Max(20.0, Spacing * 5.5),
            MinWidth: 0.0,
            Padding: Edges(0.0, Spacing * 1.5),
            BorderWidth: 0.0,
            BoxShadows: []BoxShadow{},
        }
        DisclosureRootDefault = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            Overflow: Overflow.Hidden,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        DisclosureContentDefault = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Padding: ControlPadding,
            BorderWidth: Edges(BorderWidth, 0.0, 0.0, 0.0),
            BorderColor: Border,
        }
        ToastStackDefault = Style{
            Width: 360.0,
            MaxWidth: Length.Percent(100.0),
            Gap: ControlGap,
            Padding: PanelPadding,
        }
        MenuPanelDefault = Style{
            MinWidth: 160.0,
            MaxHeight: 360.0,
            Padding: Spacing,
            Gap: 2.0,
            BackgroundColor: Overlay,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            OverflowY: Overflow.Scroll,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        MenuSeparatorDefault = Style{
            Width: Length.Percent(100.0),
            Height: BorderWidth,
            Margin: Edges(Spacing, 0.0),
            BackgroundColor: Border,
        }
        TabCloseButtonDefault = Style{
            Width: 20.0,
            Height: 20.0,
            MinWidth: 0.0,
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: ControlRadius * 0.5,
            BackgroundColor: Color.Transparent,
            Color: MutedText,
            BoxShadows: []BoxShadow{},
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            HoverStyle: Style{BackgroundColor: Text.WithOpacity(dark ? 0.16 : 0.11), Color: Text},
            ActiveStyle: Style{BackgroundColor: Text.WithOpacity(dark ? 0.24 : 0.18), Color: Text},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        TabCloseButtonLayout = Style{
            Width: 20.0,
            Height: 20.0,
            MinWidth: 0.0,
            Padding: 0.0,
            BorderWidth: 0.0,
            BoxShadows: []BoxShadow{},
        }
        BreadcrumbRootDefault = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Gap: Spacing,
            AlignItems: AlignItems.Center,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        BreadcrumbLinkDefault = Style{
            Height: Math.Max(24.0, ControlHeight - Spacing),
            MinWidth: 0.0,
            Padding: Edges(0.0, Spacing * 1.5),
            Gap: Spacing,
            BorderWidth: 0.0,
            BorderRadius: ControlRadius * 0.5,
            BackgroundColor: Color.Transparent,
            Color: MutedText,
            FontSize: FontSize,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            BoxShadows: []BoxShadow{},
            HoverStyle: Style{BackgroundColor: Hover, Color: Text},
            ActiveStyle: Style{BackgroundColor: Pressed, Color: Text},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        BreadcrumbLinkLayout = Style{
            Height: Math.Max(24.0, ControlHeight - Spacing),
            MinWidth: 0.0,
            Padding: Edges(0.0, Spacing * 1.5),
            BorderWidth: 0.0,
            BoxShadows: []BoxShadow{},
        }
        CommandPaletteSurfaceDefault = Style{
            Width: 560.0,
            MaxWidth: Length.Percent(100.0),
            MaxHeight: 460.0,
            BackgroundColor: Overlay,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            Overflow: Overflow.Hidden,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        CommandGroupHeaderDefault = Style{
            Width: Length.Percent(100.0),
            Padding: Edges(Spacing * 1.5, ControlPadding, Spacing, ControlPadding),
            Color: MutedText,
            FontSize: CaptionFontSize,
            FontWeight: LabelFontWeight,
        }
        WindowChromeDefault = Style{
            Width: Length.Percent(100.0),
            Height: Math.Max(36.0, ControlHeight + Spacing),
            MinWidth: 0.0,
            Padding: Edges(0.0, 0.0, 0.0, ControlPadding),
            Gap: ControlGap,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: Edges(0.0, 0.0, BorderWidth, 0.0),
            BorderColor: Border,
            AlignItems: AlignItems.Center,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        WindowCaptionButtonLayout = Style{
            Width: 42.0,
            Height: Length.Percent(100.0),
            MinWidth: 0.0,
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BoxShadows: []BoxShadow{},
        }

        dialogSurfaceDefaults = [2]Style
        dialogSurfaceDefaults[0] = Style{
            Width: 520.0,
            MaxWidth: Length.Percent(100.0),
            MaxHeight: Length.Percent(90.0),
            Padding: PanelPadding,
            Gap: ControlGap * 1.5,
            BackgroundColor: Overlay,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        dialogSurfaceDefaults[1] = Style{
            BasedOn: dialogSurfaceDefaults[0],
            Width: Length.Percent(100.0),
            Height: Length.Percent(100.0),
            MaxHeight: Length.Percent(100.0),
            BorderRadius: 0.0,
        }

        listRowDefaults = [2]Style
        listRowDefaults[0] = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            MinHeight: ControlHeight,
            Padding: Edges(Spacing * 1.5, ControlPadding),
            Gap: ControlGap,
            BackgroundColor: Color.Transparent,
            Color: Text,
            BorderRadius: ControlRadius,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            FontSize: FontSize,
            LineHeight: LineHeight,
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText, Opacity: DisabledOpacity},
        }
        listRowDefaults[1] = Style{
            BasedOn: listRowDefaults[0],
            BackgroundColor: Active,
            HoverStyle: Style{BackgroundColor: Active},
            ActiveStyle: Style{BackgroundColor: Active},
        }

        disclosureHeaderDefaults = [2]Style
        disclosureHeaderDefaults[0] = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            MinHeight: ControlHeight,
            Padding: Edges(Spacing * 1.5, ControlPadding),
            Gap: ControlGap,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BackgroundColor: Color.Transparent,
            Color: Text,
            FontSize: FontSize,
            FontWeight: LabelFontWeight,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Start,
            BoxShadows: []BoxShadow{},
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        disclosureHeaderDefaults[1] = Style{BasedOn: disclosureHeaderDefaults[0],}

        splitDividerDefaults = [2]Style
        splitDividerDefaults[0] = Style{
            Width: 8.0,
            Height: Length.Percent(100.0),
            Margin: Edges(0.0, -3.5),
            FlexShrink: 0.0,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            BackgroundColor: Color.Transparent,
            FocusStyle: FocusStyle,
        }
        splitDividerDefaults[1] = Style{
            Width: Length.Percent(100.0),
            Height: 8.0,
            Margin: Edges(-3.5, 0.0),
            FlexShrink: 0.0,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            BackgroundColor: Color.Transparent,
            FocusStyle: FocusStyle,
        }

        toastCardDefaults = [5]Style
        for t in 0 ... 5 {
            let tone = Tone(t)
            let accent = tone == Tone.Neutral ? Border : ToneColor(tone)
            toastCardDefaults[t] = Style{
                Width: Length.Percent(100.0),
                Padding: Edges(Spacing * 2.5, ControlPadding),
                Gap: ControlGap,
                BackgroundColor: Overlay,
                Color: Text,
                BorderWidth: Edges(BorderWidth, BorderWidth, BorderWidth, tone == Tone.Neutral ? BorderWidth : 3.0),
                BorderColor: accent,
                BorderRadius: PanelRadius,
                AlignItems: AlignItems.Center,
                FontSize: FontSize,
                LineHeight: LineHeight,
            }
        }

        menuItemDefaults = [2]Style
        menuItemDefaults[0] = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Height: ControlHeight,
            Padding: Edges(0.0, ControlPadding),
            Gap: ControlGap,
            BorderWidth: 0.0,
            BorderRadius: ControlRadius * 0.75,
            BackgroundColor: Color.Transparent,
            Color: Text,
            FontSize: FontSize,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Start,
            BoxShadows: []BoxShadow{},
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: Style{
                OutlineWidth: Math.Max(1.0, FocusRingWidth),
                OutlineColor: Focus,
                OutlineOffset: -FocusRingWidth
            },
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        menuItemDefaults[1] = Style{
            BasedOn: menuItemDefaults[0],
            BackgroundColor: Active,
            HoverStyle: Style{BackgroundColor: Active},
            ActiveStyle: Style{BackgroundColor: Active},
        }

        tabBarRootDefaults = [2]Style
        tabBarRootDefaults[0] = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Gap: Spacing * 0.5,
            AlignItems: AlignItems.Center,
            BorderWidth: Edges(0.0, 0.0, BorderWidth, 0.0),
            BorderColor: Border,
        }
        tabBarRootDefaults[1] = Style{
            MinWidth: 0.0,
            Gap: Spacing * 0.5,
            BorderWidth: Edges(0.0, BorderWidth, 0.0, 0.0),
            BorderColor: Border,
        }

        tabItemDefaults = [8]Style
        let tabCorner = ControlRadius * 0.75
        for p in 0 ... 4 {
            let roundTop = p == 0
            let roundBottom = p == 1
            let roundLeft = (p == 2 && !RightToLeft) || (p == 3 && RightToLeft)
            let roundRight = (p == 3 && !RightToLeft) || (p == 2 && RightToLeft)
            tabItemDefaults[p * 2 + 0] = Style{
                Height: ControlHeight,
                MinWidth: 0.0,
                Padding: 0.0,
                Gap: 0.0,
                BorderWidth: 0.0,
                BorderTopLeftRadius: (roundTop || roundLeft) ? tabCorner : 0.0,
                BorderTopRightRadius: (roundTop || roundRight) ? tabCorner : 0.0,
                BorderBottomLeftRadius: (roundBottom || roundLeft) ? tabCorner : 0.0,
                BorderBottomRightRadius: (roundBottom || roundRight) ? tabCorner : 0.0,
                BackgroundColor: Color.Transparent,
                Color: MutedText,
                FontSize: FontSize,
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Start,
                BoxShadows: []BoxShadow{},
                HoverStyle: Style{BackgroundColor: Hover, Color: Text},
                ActiveStyle: Style{BackgroundColor: Pressed, Color: Text},
                FocusStyle: FocusStyle,
                DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
            }
            tabItemDefaults[p * 2 + 1] = Style{
                BasedOn: tabItemDefaults[p * 2 + 0],
                BackgroundColor: Active,
                Color: Text,
                FontWeight: LabelFontWeight,
                HoverStyle: Style{BackgroundColor: Active, Color: Text},
                ActiveStyle: Style{BackgroundColor: Active, Color: Text},
            }
        }

        navRailRootDefaults = [2]Style
        navRailRootDefaults[0] = Style{
            Width: 64.0,
            Height: Length.Percent(100.0),
            Padding: Spacing * 2.0,
            Gap: Spacing,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: Edges(0.0, BorderWidth, 0.0, 0.0),
            BorderColor: Border,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        navRailRootDefaults[1] = Style{BasedOn: navRailRootDefaults[0], Width: 220.0,}

        navRailItemDefaults = [2]Style
        navRailItemDefaults[0] = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Height: ControlHeight + Spacing,
            Padding: Edges(0.0, ControlPadding * 0.75),
            Gap: ControlGap,
            BorderWidth: 0.0,
            BorderRadius: ControlRadius,
            BackgroundColor: Color.Transparent,
            Color: MutedText,
            FontSize: FontSize,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Start,
            BoxShadows: []BoxShadow{},
            HoverStyle: Style{BackgroundColor: Hover, Color: Text},
            ActiveStyle: Style{BackgroundColor: Pressed, Color: Text},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        navRailItemDefaults[1] = Style{
            BasedOn: navRailItemDefaults[0],
            BackgroundColor: Active,
            Color: Text,
            FontWeight: LabelFontWeight,
            HoverStyle: Style{BackgroundColor: Active, Color: Text},
            ActiveStyle: Style{BackgroundColor: Active, Color: Text},
        }

        commandRowDefaults = [2]Style
        commandRowDefaults[0] = Style{BasedOn: menuItemDefaults[0], Height: ControlHeight + Spacing, BorderRadius: 0.0,}
        commandRowDefaults[1] = Style{
            BasedOn: commandRowDefaults[0],
            BackgroundColor: Active,
            HoverStyle: Style{BackgroundColor: Active},
            ActiveStyle: Style{BackgroundColor: Active},
        }

        windowCaptionButtonDefaults = [2]Style
        windowCaptionButtonDefaults[0] = Style{
            Width: 42.0,
            Height: Length.Percent(100.0),
            MinWidth: 0.0,
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BackgroundColor: Color.Transparent,
            Color: Text,
            BoxShadows: []BoxShadow{},
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            HoverStyle: Style{BackgroundColor: Hover},
            ActiveStyle: Style{BackgroundColor: Pressed},
            FocusStyle: FocusStyle,
            DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: DisabledText},
        }
        windowCaptionButtonDefaults[1] = Style{
            BasedOn: windowCaptionButtonDefaults[0],
            HoverStyle: Style{BackgroundColor: DangerFill, Color: OnAccent},
            ActiveStyle: Style{BackgroundColor: DangerFill, Color: OnAccent},
        }

        listRowLayouts = [4]Style
        disclosureHeaderLayouts = [4]Style
        menuItemLayouts = [4]Style
        tabItemLayouts = [8]Style
        navRailItemLayouts = [8]Style
        commandRowLayouts = [4]Style
        for d in 0 ... 4 {
            let density = Density(d)
            let h = ControlHeightFor(density)
            let p = ControlPaddingFor(density)
            listRowLayouts[d] = Style{MinHeight: h, Padding: Edges(Spacing * 1.5, p)}
            disclosureHeaderLayouts[d] = Style{
                MinHeight: h,
                Height: Length.Auto,
                MinWidth: 0.0,
                Padding: Edges(Spacing * 1.5, p),
                BorderWidth: 0.0,
                JustifyContent: JustifyContent.Start,
                BoxShadows: []BoxShadow{},
            }
            menuItemLayouts[d] = Style{
                Height: h,
                MinWidth: 0.0,
                Padding: Edges(0.0, p),
                BorderWidth: 0.0,
                JustifyContent: JustifyContent.Start,
                BoxShadows: []BoxShadow{},
            }
            commandRowLayouts[d] = Style{
                Height: h + Spacing,
                MinWidth: 0.0,
                Padding: Edges(0.0, p),
                BorderWidth: 0.0,
                BorderRadius: 0.0,
                JustifyContent: JustifyContent.Start,
                BoxShadows: []BoxShadow{},
            }
            tabItemLayouts[d * 2 + 0] = Style{
                Height: h,
                MinWidth: 0.0,
                Padding: 0.0,
                BorderWidth: 0.0,
                JustifyContent: JustifyContent.Start,
                BoxShadows: []BoxShadow{},
            }
            tabItemLayouts[d * 2 + 1] = Style{
                Width: Length.Percent(100.0),
                Height: h,
                MinWidth: 0.0,
                Padding: 0.0,
                BorderWidth: 0.0,
                JustifyContent: JustifyContent.Start,
                BoxShadows: []BoxShadow{},
            }
            navRailItemLayouts[d * 2 + 0] = Style{
                Width: Length.Percent(100.0),
                Height: h + Spacing,
                MinWidth: 0.0,
                Padding: 0.0,
                BorderWidth: 0.0,
                JustifyContent: JustifyContent.Center,
                BoxShadows: []BoxShadow{},
            }
            navRailItemLayouts[d * 2 + 1] = Style{
                Width: Length.Percent(100.0),
                Height: h + Spacing,
                MinWidth: 0.0,
                Padding: Edges(0.0, p),
                BorderWidth: 0.0,
                JustifyContent: JustifyContent.Start,
                BoxShadows: []BoxShadow{},
            }
        }

        comboTriggerDefaults = [8]Style
        for focused in 0 ... 2 {
            for invalid in 0 ... 2 {
                for disabled in 0 ... 2 {
                    let isFocused = focused == 1
                    let isInvalid = invalid == 1
                    let isDisabled = disabled == 1
                    let border = isInvalid ? Danger : (isFocused ? Focus : InputBorder)
                    let idx = ((focused * 2) + invalid) * 2 + disabled
                    comboTriggerDefaults[idx] = Style{
                        Width: Length.Percent(100.0),
                        MinWidth: 0.0,
                        FlexDirection: FlexDirection.Row,
                        AlignItems: AlignItems.Center,
                        JustifyContent: JustifyContent.SpaceBetween,
                        Gap: ControlGap,
                        BackgroundColor: isDisabled ? Sunken : Field,
                        Color: isDisabled ? DisabledText : Text,
                        BorderWidth: BorderWidth,
                        BorderColor: isDisabled ? Border : border,
                        BorderRadius: ControlRadius,
                        FontSize: FontSize,
                        LineHeight: LineHeight,
                        BoxShadows: []BoxShadow{},
                        HoverStyle: Style{BorderColor: isInvalid ? Danger : Text},
                        FocusStyle: FocusStyle,
                        DisabledStyle: Style{
                            BackgroundColor: Sunken,
                            Color: DisabledText,
                            BorderColor: Border,
                            Opacity: DisabledOpacity,
                        },
                    }
                }
            }
        }
        ComboPopupDefault = Style{BasedOn: OverlaySurfaceDefault, Overflow: Overflow.Hidden, Padding: 0.0,}
        CalendarRootDefault = Style{
            Width: 280.0,
            MinWidth: 0.0,
            Padding: ControlPadding,
            Gap: ControlGap,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            FontSize: FontSize,
            LineHeight: LineHeight,
        }
        CalendarWeekdayDefault = Style{
            Color: MutedText,
            FontSize: CaptionFontSize,
            FontWeight: LabelFontWeight,
            TextAlign: TextAlign.Center,
        }
        calendarDayDefaults = [8]Style
        for sel in 0 ... 2 {
            for tod in 0 ... 2 {
                for outM in 0 ... 2 {
                    let isSelected = sel == 1
                    let isToday = tod == 1
                    let isOutside = outM == 1
                    let idx = ((sel * 2) + tod) * 2 + outM
                    calendarDayDefaults[idx] = Style{
                        Width: Length.Percent(100.0),
                        MinWidth: 0.0,
                        Padding: 0.0,
                        BorderRadius: ControlRadius,
                        BorderWidth: isToday && !isSelected ? BorderWidth : 0.0,
                        BorderColor: isToday ? Accent : Color.Transparent,
                        BackgroundColor: isSelected ? Accent : Color.Transparent,
                        Color: isSelected ? OnAccent : (isOutside ? MutedText : Text),
                        FontSize: FontSize,
                        FontWeight: isSelected || isToday ? LabelFontWeight : 400,
                        JustifyContent: JustifyContent.Center,
                        AlignItems: AlignItems.Center,
                        BoxShadows: []BoxShadow{},
                        HoverStyle: Style{BackgroundColor: isSelected ? AccentHover : Hover},
                        ActiveStyle: Style{BackgroundColor: isSelected ? AccentPressed : Pressed},
                        FocusStyle: FocusStyle,
                        DisabledStyle: Style{
                            BackgroundColor: Color.Transparent,
                            Color: DisabledText,
                            Opacity: DisabledOpacity,
                        },
                    }
                }
            }
        }
        calendarDayLayouts = [4]Style
        timeSegmentDefaults = [4]Style
        treeRowLayouts = [4]Style
        dataGridHeaderCellLayouts = [4]Style
        dataGridCellLayouts = [4]Style
        for d in 0 ... 4 {
            let density = Density(d)
            let h = ControlHeightFor(density)
            let p = ControlPaddingFor(density)
            calendarDayLayouts[d] = Style{Height: h, MinWidth: 0.0, Padding: 0.0, BoxShadows: []BoxShadow{},}
            timeSegmentDefaults[d] = Style{
                BasedOn: embeddedEntryResets[d],
                Width: 40.0,
                MinWidth: 32.0,
                TextAlign: TextAlign.Center,
                Padding: Edges(0.0, 2.0),
            }
            treeRowLayouts[d] = Style{
                Width: Length.Percent(100.0),
                Height: h,
                MinWidth: 0.0,
                AlignItems: AlignItems.Center,
                Gap: Spacing,
                Padding: Edges(0.0, p),
            }
            dataGridHeaderCellLayouts[d] = Style{
                Height: h,
                MinWidth: 0.0,
                Padding: Edges(0.0, p),
                AlignItems: AlignItems.Center,
            }
            dataGridCellLayouts[d] = Style{MinWidth: 0.0, Padding: Edges(0.0, p), AlignItems: AlignItems.Center,}
        }
        ColorPickerRootDefault = Style{
            Width: 240.0,
            MinWidth: 0.0,
            Gap: ControlGap,
            AlignItems: AlignItems.Stretch,
            LineHeight: LineHeight,
        }
        ColorWheelDefault = Style{Position: PositionType.Relative, FlexShrink: 0.0, FocusStyle: FocusStyle,}
        ColorMarkerDefault = Style{
            Position: PositionType.Absolute,
            BorderWidth: Math.Max(2.0, BorderWidth * 2.0),
            BorderColor: OnAccent,
        }
        ColorSwatchDefault = Style{
            Width: ControlHeight,
            Height: ControlHeight,
            FlexShrink: 0.0,
            BorderRadius: ControlRadius,
            BorderWidth: BorderWidth,
            BorderColor: InputBorder,
        }
        ListViewRootDefault = Style{
            Width: Length.Percent(100.0),
            Height: Length.Percent(100.0),
            MinWidth: 0.0,
            MinHeight: 0.0,
            BackgroundColor: Panel,
            Color: Text,
            BorderWidth: BorderWidth,
            BorderColor: Border,
            BorderRadius: PanelRadius,
            Overflow: Overflow.Hidden,
            FontSize: FontSize,
            LineHeight: LineHeight,
            FocusStyle: FocusStyle,
        }
        ListViewSectionHeaderDefault = Style{
            Width: Length.Percent(100.0),
            Padding: Edges(Spacing, ControlPadding),
            Color: MutedText,
            FontSize: CaptionFontSize,
            FontWeight: LabelFontWeight,
        }
        TreeViewRootDefault = Style{BasedOn: ListViewRootDefault,}
        treeRowDefaults = [4]Style
        for sel in 0 ... 2 {
            for drop in 0 ... 2 {
                let isSelected = sel == 1
                let isDrop = drop == 1
                treeRowDefaults[sel * 2 + drop] = Style{
                    Width: Length.Percent(100.0),
                    MinWidth: 0.0,
                    BackgroundColor: isSelected ? Active : Color.Transparent,
                    Color: Text,
                    BorderWidth: isDrop ? BorderWidth : 0.0,
                    BorderColor: isDrop ? Accent : Color.Transparent,
                    FontSize: FontSize,
                    LineHeight: LineHeight,
                    HoverStyle: Style{BackgroundColor: isSelected ? Active : Hover},
                }
            }
        }
        DataGridRootDefault = Style{BasedOn: ListViewRootDefault,}
        DataGridHeaderRowDefault = Style{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            BackgroundColor: Sunken,
            Color: MutedText,
            BorderWidth: Edges(0.0, 0.0, BorderWidth, 0.0),
            BorderColor: Border,
            FontSize: CaptionFontSize,
            FontWeight: LabelFontWeight,
            LineHeight: LineHeight,
        }
        DataGridHeaderCellDefault = Style{
            MinWidth: 0.0,
            Color: MutedText,
            FontSize: CaptionFontSize,
            FontWeight: LabelFontWeight,
            AlignItems: AlignItems.Center,
            Overflow: Overflow.Hidden,
        }
        dataGridRowDefaults = [8]Style
        for sel in 0 ... 2 {
            for act in 0 ... 2 {
                for hov in 0 ... 2 {
                    let isSelected = sel == 1
                    let isActive = act == 1
                    let showHover = hov == 1
                    let idx = ((sel * 2) + act) * 2 + hov
                    dataGridRowDefaults[idx] = Style{
                        Width: Length.Percent(100.0),
                        MinWidth: 0.0,
                        BackgroundColor: isSelected ? Active : (isActive ? RowHover : Panel),
                        Color: Text,
                        BorderWidth: Edges(0.0, 0.0, BorderWidth, 0.0),
                        BorderColor: Border,
                        FontSize: FontSize,
                        LineHeight: LineHeight,
                        HoverStyle: showHover ? Style{BackgroundColor: isSelected ? Active : RowHover} : nil,
                    }
                }
            }
        }
        DataGridCellDefault = Style{
            MinWidth: 0.0,
            Color: Text,
            FontSize: FontSize,
            LineHeight: LineHeight,
            AlignItems: AlignItems.Center,
            Overflow: Overflow.Hidden,
        }
        DataGridResizeHandleDefault = Style{
            Width: 8.0,
            Height: Length.Percent(100.0),
            Cursor: Cursor.ResizeHorizontal,
            FocusStyle: FocusStyle,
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

    internal func BadgeSolidDefault(tone Tone) Style -> badgeSolidDefaults[int32(tone)]

    internal func BadgeDotDefault(tone Tone) Style -> badgeDotDefaults[int32(tone)]

    internal func BadgeAnchoredDotDefault(tone Tone) Style -> badgeAnchoredDotDefaults[int32(tone)]

    internal func BannerFilledDefault(tone Tone) Style -> bannerFilledDefaults[int32(tone)]

    internal func BannerRuleDefault(tone Tone) Style -> bannerRuleDefaults[int32(tone)]

    internal func BannerInlineDefault(tone Tone) Style -> bannerInlineDefaults[int32(tone)]

    internal func BannerBarDefault(tone Tone) Style -> bannerBarDefaults[int32(tone)]

    internal func ChipDefault(tone Tone, selected bool) Style ->
    selected ? chipSelectedDefaults[int32(tone)] : chipDefaults[int32(tone)]

    internal func ProgressFillDefault(tone Tone) Style -> progressFillDefaults[int32(tone)]

    internal func ControlHeightFor(density Density) float64 -> switch density {
        case Density.Compact: Math.Max(24.0, ControlHeight - Spacing)
        case Density.Comfortable: ControlHeight + Spacing
        case Density.Touch: Math.Max(44.0, ControlHeight + Spacing * 3.0)
        default: ControlHeight
    }

    internal func ControlPaddingFor(density Density) float64 -> switch density {
        case Density.Compact: Math.Max(6.0, ControlPadding - Spacing)
        case Density.Comfortable: ControlPadding + Spacing
        case Density.Touch: ControlPadding + Spacing
        default: ControlPadding
    }

    internal func ActionButtonDefault(variantIndex int32, pressed bool) Style ->
    pressed ? actionButtonPressedDefaults[variantIndex] : actionButtonDefaults[variantIndex]

    internal func ButtonDensityLayout(density Density) Style -> buttonDensityLayouts[int32(density)]

    internal func IconButtonDefault(variantIndex int32, active bool) Style ->
    active ? iconButtonActiveDefaults[variantIndex] : iconButtonDefaults[variantIndex]

    internal func IconButtonLayout(density Density, clearShadow bool) Style ->
    clearShadow ? iconButtonNoShadowLayouts[int32(density)] : iconButtonLayouts[int32(density)]

    internal func ChoiceRowDefault(hasLabel bool, density Density) Style ->
    choiceRowDefaults[int32(density) * 2 + (hasLabel ? 1 : 0)]

    internal func ChoiceRowLayout(hasLabel bool, density Density) Style ->
    choiceRowLayouts[int32(density) * 2 + (hasLabel ? 1 : 0)]

    internal func ChoiceCardDefault(active bool) Style -> choiceCardDefaults[active ? 1 : 0]

    internal func ChoiceCardLayout(density Density) Style -> choiceCardLayouts[int32(density)]

    internal func CheckboxIndicatorDefault(active bool, disabled bool) Style ->
    checkboxIndicatorDefaults[(active ? 2 : 0) + (disabled ? 1 : 0)]

    internal func RadioIndicatorDefault(selected bool, disabled bool) Style ->
    radioIndicatorDefaults[(selected ? 2 : 0) + (disabled ? 1 : 0)]

    internal func RadioDotDefault(disabled bool) Style -> radioDotDefaults[disabled ? 1 : 0]

    internal func SwitchTrackDefault(on bool, disabled bool) Style ->
    switchTrackDefaults[(on ? 2 : 0) + (disabled ? 1 : 0)]

    internal func SwitchThumbDefault(on bool, disabled bool) Style ->
    switchThumbDefaults[(on ? 2 : 0) + (disabled ? 1 : 0)]

    internal func GroupDefault(orientation AccessibilityOrientation) Style ->
    groupDefaults[orientation == AccessibilityOrientation.Horizontal ? 0 : 1]

    internal func SegmentedGroupDefault(orientation AccessibilityOrientation) Style ->
    segmentedGroupDefaults[orientation == AccessibilityOrientation.Vertical ? 1 : 0]

    internal func ToggleItemDefault(variantIndex int32, active bool) Style ->
    active ? toggleItemActiveDefaults[variantIndex] : toggleItemDefaults[variantIndex]

    internal func ToggleItemLayout(variantIndex int32, stretch bool, density Density) Style ->
    toggleItemLayouts[(variantIndex * 2 + (stretch ? 1 : 0)) * 4 + int32(density)]

    internal func StepperPillDefault(tone Tone, state int32) Style ->
    stepperPillDefaults[int32(tone) * 3 + state]

    internal func RatingRootDefault(density Density) Style -> ratingRootDefaults[int32(density)]

    internal func TextEntryDefault(invalid bool) Style -> textEntryDefaults[invalid ? 1 : 0]

    internal func EntryDensityLayout(density Density) Style -> entryDensityLayouts[int32(density)]

    internal func EmbeddedEntryReset(density Density) Style -> embeddedEntryResets[int32(density)]

    internal func FieldFrameDefault(focused bool, invalid bool, disabled bool) Style ->
    fieldFrameDefaults[((focused ? 2 : 0) + (invalid ? 1 : 0)) * 2 + (disabled ? 1 : 0)]

    internal func TextAreaEditorDefault(invalid bool) Style -> textAreaEditorDefaults[invalid ? 1 : 0]

    internal func TokenFrameDefault(focused bool, invalid bool, disabled bool) Style ->
    tokenFrameDefaults[((focused ? 2 : 0) + (invalid ? 1 : 0)) * 2 + (disabled ? 1 : 0)]

    internal func TokenChipLayout(density Density) Style -> tokenChipLayouts[int32(density)]

    internal func SearchListRowDefault(selected bool) Style -> searchListRowDefaults[selected ? 1 : 0]

    internal func SearchListRowLayout(density Density) Style -> searchListRowLayouts[int32(density)]

    internal func SliderRootDefault(horizontal bool, density Density) Style ->
    sliderRootDefaults[int32(density) * 2 + (horizontal ? 0 : 1)]

    internal func SliderTrackDefault(horizontal bool) Style -> sliderTrackDefaults[horizontal ? 0 : 1]

    internal func SliderFillDefault(tone Tone, disabled bool) Style ->
    sliderFillDefaults[int32(tone) * 2 + (disabled ? 1 : 0)]

    internal func SliderThumbDefault(tone Tone, disabled bool) Style ->
    sliderThumbDefaults[int32(tone) * 2 + (disabled ? 1 : 0)]

    internal func PassThroughPortal(build() -> Blob) Blob ->
    ScrimlessTheme != nil ? Theme.Scope(ScrimlessTheme, build) : build()

    internal func DialogSurfaceDefault(fullscreen bool) Style -> dialogSurfaceDefaults[fullscreen ? 1 : 0]

    internal func ListRowDefault(selected bool) Style -> listRowDefaults[selected ? 1 : 0]

    internal func ListRowLayout(density Density) Style -> listRowLayouts[int32(density)]

    internal func DisclosureHeaderDefault(expanded bool) Style -> disclosureHeaderDefaults[expanded ? 1 : 0]

    internal func DisclosureHeaderLayout(density Density) Style -> disclosureHeaderLayouts[int32(density)]

    internal func SplitDividerDefault(horizontal bool) Style -> splitDividerDefaults[horizontal ? 0 : 1]

    internal func ToastCardDefault(tone Tone) Style -> toastCardDefaults[int32(tone)]

    internal func MenuItemDefault(active bool) Style -> menuItemDefaults[active ? 1 : 0]

    internal func MenuItemLayout(density Density) Style -> menuItemLayouts[int32(density)]

    internal func TabBarRootDefault(vertical bool) Style -> tabBarRootDefaults[vertical ? 1 : 0]

    internal func TabItemDefault(selected bool, placement int32) Style -> tabItemDefaults[
        placement * 2 + (selected ? 1 : 0)
    ]

    internal func TabItemLayout(vertical bool, density Density) Style -> tabItemLayouts[
        int32(density) * 2 + (vertical ? 1 : 0)
    ]

    internal func NavRailRootDefault(expanded bool) Style -> navRailRootDefaults[expanded ? 1 : 0]

    internal func NavRailItemDefault(selected bool) Style -> navRailItemDefaults[selected ? 1 : 0]

    internal func NavRailItemLayout(expanded bool, density Density) Style -> navRailItemLayouts[
        int32(density) * 2 + (expanded ? 1 : 0)
    ]

    internal func CommandRowDefault(active bool) Style -> commandRowDefaults[active ? 1 : 0]

    internal func CommandRowLayout(density Density) Style -> commandRowLayouts[int32(density)]

    internal func WindowCaptionButtonDefault(isClose bool) Style -> windowCaptionButtonDefaults[isClose ? 1 : 0]

    internal func ComboTriggerDefault(focused bool, invalid bool, disabled bool) Style ->
    comboTriggerDefaults[((focused ? 2 : 0) + (invalid ? 1 : 0)) * 2 + (disabled ? 1 : 0)]

    internal func CalendarDayDefault(selected bool, today bool, outsideMonth bool) Style ->
    calendarDayDefaults[((selected ? 2 : 0) + (today ? 1 : 0)) * 2 + (outsideMonth ? 1 : 0)]

    internal func CalendarDayLayout(density Density) Style -> calendarDayLayouts[int32(density)]

    internal func TimeSegmentDefault(density Density) Style -> timeSegmentDefaults[int32(density)]

    internal func TreeRowDefault(selected bool, dropTarget bool) Style ->
    treeRowDefaults[(selected ? 2 : 0) + (dropTarget ? 1 : 0)]

    internal func TreeRowLayout(density Density) Style -> treeRowLayouts[int32(density)]

    internal func DataGridHeaderCellLayout(density Density) Style -> dataGridHeaderCellLayouts[int32(density)]

    internal func DataGridRowDefault(selected bool, active bool, showHover bool) Style ->
    dataGridRowDefaults[((selected ? 2 : 0) + (active ? 1 : 0)) * 2 + (showHover ? 1 : 0)]

    internal func DataGridCellLayout(density Density) Style -> dataGridCellLayouts[int32(density)]

    shared {
        private func resolveIsDark(source Theme?) bool {
            guard let theme = source else {
                return false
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

    internal func Layer(under Style?, over Style?) Style? {
        guard let bottom = under else {
            return over
        }
        guard let top = over else {
            return bottom
        }
        return Theme{BasedOn: Theme{Container: bottom}, Container: top}.Container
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
