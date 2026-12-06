package Goo.Widgets.Feedback

import Goo
import Goo.Widgets

/// A status dot or a pill containing text or a capped count.
/// Factories receive resolved props and may replace the final Goo primitives.
public data struct Badge {
    /// Badge text when Count is nil. Nil selects a dot; an empty string remains a pill.
    var Content string?
    /// Semantic color family resolved through the nearest theme. The default is Neutral.
    var Tone Tone
    /// Displayed count, capped by MaxCount with a plus suffix. Nil uses Content, or a dot when Content is nil.
    var Count int32?
    /// Count cap before the plus suffix is shown. Nil uses 99.
    var MaxCount int32?
    /// Content under the overlaid badge. Nil renders the badge by itself.
    var Anchor Blob?
    /// Enables live accessibility announcements for content changes.
    var Live bool
    /// Background color. Nil uses the nearest theme.
    var BackgroundColor Color?
    /// Text color. Nil uses the nearest theme.
    var TextColor Color?
    /// Border color. Nil uses the nearest theme.
    var BorderColor Color?
    /// Dot diameter. Nil uses the nearest theme spacing.
    var DotSize float64?
    /// Content height. Nil uses caption size plus two spacing units.
    var Height Length?
    /// Minimum width. Nil uses the resolved height.
    var MinWidth Length?
    /// Horizontal padding. Explicit zero is preserved.
    var PaddingHorizontal float64?
    /// Border width. Nil leaves the border unpainted.
    var BorderWidth float64?
    /// Radius. Nil uses half the active height. Explicit zero is preserved.
    var BorderRadius float64?
    /// Transition duration in milliseconds. Nil uses theme motion. Explicit zero is preserved.
    var TransitionMs float64?
    /// Transition easing curve. Nil resolves to Easing.EaseOut.
    var TransitionEasing Easing?
    /// Font family. Nil inherits Goo's font choice.
    var FontFamily string?
    /// Font size. Nil uses the nearest theme caption font size.
    var FontSize float64?
    /// Font weight. Nil uses the nearest theme caption font weight.
    var FontWeight int32?
    /// Accessible name. Content is the content-mode fallback; a nameless dot is decorative.
    var AccessibilityName string?
    /// Root opacity. Nil resolves to 1.
    var Opacity float64?
    /// Root transform. Nil resolves to the identity transform.
    var Transform PanelTransform?
    /// Creates the final Text from resolved props. Nil uses Badge's composition.
    /// Return a fresh element or the supplied default.
    var CreateText Func[Badge, Text]?
    /// Creates the final Container from resolved props and optional Text. Nil uses Badge's composition.
    /// Return a fresh element or the supplied default.
    var CreateRoot Func[Badge, Text?, Container]?

    /// Builds a fresh Goo tree, resolving props before invoking either primitive factory.
    public func Build() Blob {
        let theme = WidgetTheme.Read()
        if let anchor = Anchor {
            let badge = (this with{Anchor = nil}).Build()
            badge.Position = PositionType.Absolute
            badge.Top = 0.0
            badge.Right = 0.0
            return Container{Position: PositionType.Relative, anchor, badge}
        }
        let createText = CreateText
        let createRoot = CreateRoot
        let content = if let count = Count {
            count > (MaxCount ?? 99) ? (MaxCount ?? 99).ToString() + "+": count.ToString()
        } else {
            Content
        }
        let isDot = content == nil
        let dotSize = DotSize ?? theme.Spacing * 2.0
        let defaultHeight Length = theme.CaptionFontSize + theme.Spacing * 2.0
        let height = Height ?? defaultHeight
        let minWidth = MinWidth ?? height
        let padding = PaddingHorizontal ?? theme.Spacing * 1.5
        var resolvedName string? = AccessibilityName
        if resolvedName == nil && !isDot {
            resolvedName = if let count = Count {
                count.ToString()
            } else {
                content
            }
        }
        let resolved = this with{
            Content = content,
            BackgroundColor = BackgroundColor ?? (isDot ? theme.ToneColor(Tone): theme.ToneFill(Tone)),
            TextColor = TextColor ?? theme.ToneColor(Tone),
            BorderColor = BorderColor ?? (Tone == Tone.Neutral ? theme.BorderColor: theme.ToneColor(Tone)),
            FontFamily = FontFamily ?? theme.FontFamily,
            DotSize = dotSize,
            BorderWidth = BorderWidth ?? 0.0,
            Height = height,
            MinWidth = minWidth,
            PaddingHorizontal = padding,
            BorderRadius = BorderRadius ??
                (
                if isDot {
                    dotSize / 2.0
                } else {
                    height.HasMagnitude ? height.Magnitude / 2.0: (theme.CaptionFontSize + theme.Spacing * 2.0) / 2.0
                }
            ),
            TransitionMs = TransitionMs ?? theme.TransitionMs,
            TransitionEasing = TransitionEasing ?? Easing.EaseOut,
            FontSize = FontSize ?? theme.CaptionFontSize,
            FontWeight = FontWeight ?? theme.CaptionFontWeight,
            AccessibilityName = resolvedName,
            Opacity = Opacity ?? 1.0,
            Transform = Transform ?? PanelTransform{},
            CreateText = nil,
            CreateRoot = nil,
        }

        var text Text? = nil
        if !isDot {
            if let createText = createText {
                text = createText(resolved)
            } else {
                text = Text{
                    Content: resolved.Content!!,
                    Color: resolved.TextColor!!,
                    FontSize: resolved.FontSize!!,
                    FontWeight: resolved.FontWeight!!,
                }
                if let fontFamily = resolved.FontFamily {
                    text.FontFamily = fontFamily
                }
            }
        }
        if let createRoot = createRoot {
            return createRoot(resolved, text)
        }

        var semantics = Accessibility{Role: AccessibilityRole.None, Hidden: true}
        if let accessibilityName = resolved.AccessibilityName {
            semantics = Accessibility{
                Role: AccessibilityRole.Status,
                Name: accessibilityName,
                Live: Live ? AccessibilityLive.Polite: AccessibilityLive.Off
            }
        }
        if isDot {
            return Container{
                Width: resolved.DotSize!!,
                Height: resolved.DotSize!!,
                BorderRadius: resolved.BorderRadius!!,
                BorderWidth: resolved.BorderWidth!!,
                BorderColor: resolved.BorderColor!!,
                BackgroundColor: resolved.BackgroundColor!!,
                Opacity: resolved.Opacity!!,
                Transform: resolved.Transform!!,
                TransitionMs: resolved.TransitionMs!!,
                TransitionEasing: resolved.TransitionEasing!!,
                Accessibility: semantics,
            }
        }
        return Container{
            LineHeight: theme.LineHeight,
            Height: resolved.Height!!,
            MinWidth: resolved.MinWidth!!,
            Padding: Edges{Right: resolved.PaddingHorizontal!!, Left: resolved.PaddingHorizontal!!},
            BorderRadius: resolved.BorderRadius!!,
            BorderWidth: resolved.BorderWidth!!,
            BorderColor: resolved.BorderColor!!,
            BackgroundColor: resolved.BackgroundColor!!,
            Opacity: resolved.Opacity!!,
            Transform: resolved.Transform!!,
            TransitionMs: resolved.TransitionMs!!,
            TransitionEasing: resolved.TransitionEasing!!,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            Accessibility: semantics,
            text!!,
        }
    }
}

/// Shared status values for indicators and avatar presence.
public enum StatusState {
    /// Indicates no active work.
    Idle;
    /// Indicates work in progress.
    Running;
    /// Indicates work waiting for a prerequisite.
    Waiting;
    /// Indicates successful completion.
    Done;
    /// Indicates unsuccessful completion.
    Failed;
    /// Indicates an unavailable connection.
    Offline
}

/// Dot, icon or filled pill status presentation.
public enum StatusVariant {
    /// Shows a colored status dot.
    Dot;
    /// Shows a status icon.
    Icon;
    /// Shows the status in a rounded label.
    Pill
}

/// A text-labelled semantic status using the shared tone palette.
public data struct StatusIndicator {
    /// Operational state represented by the status visual and default label.
    var State StatusState
    /// Selects a status dot, icon, or pill.
    var Variant StatusVariant
    /// Optional semantic color override. Nil derives the tone from State.
    var Tone Tone?
    /// Visible and accessible status label. Nil uses the State enum name.
    var Label string?
    /// Optional icon override. Nil uses the icon selected by State.
    var Icon Blob?
    /// Enables live accessibility announcements for content changes.
    var Live bool

    /// Builds a status marker and label. Running uses Spinner.
    public func Build() Blob {
        let theme = WidgetTheme.Read()
        let tone = Tone ??
            (
            switch State {
                case StatusState.Running: Goo.Widgets.Tone.Info
                case StatusState.Waiting: Goo.Widgets.Tone.Warning
                case StatusState.Done: Goo.Widgets.Tone.Success
                case StatusState.Failed: Goo.Widgets.Tone.Danger
                default: Goo.Widgets.Tone.Neutral
            }
        )
        let label = Label ?? State.ToString()
        let indicator = if State == StatusState.Running {
            Cell.Mount[SpinnerInput, Spinner](nil, SpinnerInput{Size: 14.0, Color: theme.ToneColor(tone), Label: label})
        } else if Variant == StatusVariant.Icon {
            Icon ??
                Text{
                Content: switch State {
                    case StatusState.Done: "✓"
                    case StatusState.Failed: "!"
                    case StatusState.Waiting: "…"
                    default: "○"
                },
                Color: theme.ToneColor(tone)
            }
        } else {
            Badge{Tone: tone}.Build()
        }
        return Container{
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            Gap: theme.Spacing,
            Padding: Variant == StatusVariant.Pill ? theme.Spacing: 0.0,
            BorderRadius: theme.ControlRadius!!,
            BackgroundColor: Variant == StatusVariant.Pill ? theme.ToneFill(tone): Color.Transparent,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Status,
                Name: label,
                Live: Live ? AccessibilityLive.Polite: AccessibilityLive.Off
            },
            indicator,
            Text{Content: label, Color: theme.ToneColor(tone), FontSize: theme.CaptionFontSize},
        }
    }
}

/// Builds a fresh Goo tree for a Blob slot.
public func operator implicit (w Badge) Blob -> w.Build()
/// Builds a fresh Goo tree for a Blob slot.
public func operator implicit (w StatusIndicator) Blob -> w.Build()
