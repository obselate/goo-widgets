package Goo.Widgets.Layout

import Goo
import Goo.Widgets
import System

/// Passive hover and keyboard-focus label shown in the Window overlay.
/// Configure callbacks edit only the supplied fresh element. Create callbacks return a fresh element or the supplied default.
/// Changing a widget-owned scalar throws. Set its input value instead.
public data struct TooltipInput {
    /// Open window that schedules the hover delay.
    var Window Window?
    /// Existing control to label without changing its input handlers.
    var Target Blob?
    /// Custom label content. It and its descendants must be passive so the overlay passes pointer input through.
    var Content Blob?
    /// Simple label used when Content is absent.
    var Text string?
    /// Hover delay in milliseconds; nil uses 500 and zero shows immediately.
    var DelayMs float64?
    /// Preferred anchored position. Nil uses Top. Goo flips it at the viewport edge.
    var Placement PortalPlacement?
    /// Space around the label; nil uses the theme's gap.
    var Gap float64?
    /// Overlay order; zero uses 30.
    var ZIndex int32
    /// Optional layout style for the target wrapper.
    var RootStyle Style?
    /// Optional replacement style for the default label panel.
    var BubbleStyle Style?
    /// Configures the fresh bubble before required behavior is applied.
    /// Replace its children for custom content. Edit only the supplied element.
    /// Widget-owned fields: Accessibility.Hidden, Accessibility.Role, Focusable, HitTestSelf, TabStop.
    var ConfigureBubble Action[TooltipInput, Blob, Container]?
}

/// Wraps a control with a delayed, anchored label that never takes focus.
public open class Tooltip : Cell[TooltipInput], IDisposable {
    private let anchor ElementHandle = ElementHandle()
    private let pointerEnter Action[PointerEvent]
    private let pointerLeave Action[PointerEvent]
    private let pointerDown Action[PointerEvent]
    private let focus Action[FocusEvent]
    private let blur Action[FocusEvent]
    private let previewKeyPressed Func[Key, KeyModifiers, bool]
    private var current TooltipInput
    private var pending WindowTimer?
    private var hovered bool
    private var focused bool
    private var visible bool
    private var suppressed bool
    private var disposed bool

    /// Creates a retained tooltip with stable input callbacks.
    public init() {
        pointerEnter = (event PointerEvent) -> PointerEntered()
        pointerLeave = (event PointerEvent) -> PointerLeft()
        pointerDown = (event PointerEvent) -> Dismiss()
        focus = (event FocusEvent) -> FocusEntered()
        blur = (event FocusEvent) -> FocusLeft()
        previewKeyPressed = (key Key, modifiers KeyModifiers) -> {
            if key != Key.Escape || !visible {
                return false
            }
            Dismiss()
            return true
        }
    }

    /// Cancels a pending label when this Cell unmounts.
    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        CancelPending()
        if let window = current.Window {
            window.PreviewKeyPressed -= previewKeyPressed
        }
    }

    protected override func Build(input TooltipInput) Blob {
        let theme = WidgetTheme.Read()
        if input.Window == nil || input.Target == nil {
            throw ArgumentException("Tooltip requires Window and Target")
        }
        if input.Content == nil && String.IsNullOrWhiteSpace(input.Text) {
            throw ArgumentException("Tooltip requires Content or Text")
        }
        let delay = input.DelayMs ?? 500.0
        let gap = input.Gap ?? theme.ControlGap
        if !Double.IsFinite(delay) || delay < 0.0 || !Double.IsFinite(gap) || gap < 0.0 {
            throw ArgumentOutOfRangeException("input", "Tooltip delay and gap must be finite and nonnegative")
        }
        if input.Placement != nil && !Enum.IsDefined(input.Placement!!) {
            throw ArgumentOutOfRangeException("Placement")
        }
        if current.Window != input.Window {
            CancelPending()
            if let window = current.Window {
                window.PreviewKeyPressed -= previewKeyPressed
            }
            input.Window!!.PreviewKeyPressed += previewKeyPressed
            hovered = false
            focused = false
            visible = false
            suppressed = false
        }
        current = input with{DelayMs = delay, Gap = gap, ZIndex = input.ZIndex == 0 ? 30: input.ZIndex, Placement = input.Placement ?? PortalPlacement.Top}
        let root = Container{
            LineHeight: theme.LineHeight,
            BasedOn: current.RootStyle,
            Handle: anchor,
            Position: PositionType.Relative,
            HitTestSelf: false,
            OnPointerEnter: pointerEnter,
            OnPointerLeave: pointerLeave,
            OnPointerDown: pointerDown,
            OnFocus: focus,
            OnBlur: blur,
            input.Target!!,
        }
        if input.Target!!.Disabled {
            root.Children.Add(
                Container{
                    Position: PositionType.Absolute,
                    Left: 0.0,
                    Right: 0.0,
                    Top: 0.0,
                    Bottom: 0.0,
                    HitTestSelf: true,
                    Focusable: false,
                    TabStop: false,
                    Accessibility: Accessibility{Role: AccessibilityRole.None, Hidden: true},
                }
            )
        }
        if visible {
            let content = current.Content ??
            Text{
                Content: current.Text!!,
                FontFamily: theme.FontFamily,
                FontSize: theme.CaptionFontSize,
                FontWeight: theme.CaptionFontWeight,
                Color: theme.TextColor,
            }
            let bubble = Container{
                    Padding: Edges(theme.Spacing * 1.5, theme.ControlPadding),
                    MaxWidth: 32.5 * theme.CaptionFontSize * theme.PlatformTextScaleFactor,
                    BackgroundColor: theme.OverlayColor,
                    BorderColor: theme.BorderColor,
                    BorderWidth: theme.BorderWidth,
                    BorderRadius: theme.PanelRadius!!,
                    BasedOn: current.BubbleStyle ?? theme.OverlayStyle,
                    content,
                }
            if let configure = current.ConfigureBubble {
                let originalAccessibilityHidden = (bubble.Accessibility?.Hidden ?? false)
                let originalAccessibilityRole = (bubble.Accessibility?.Role ?? AccessibilityRole(0))
                let originalFocusable = bubble.Focusable
                let originalHitTestSelf = bubble.HitTestSelf
                let originalTabStop = bubble.TabStop
                configure.Invoke(current, content, bubble)
                if (bubble.Accessibility?.Hidden ?? false) != originalAccessibilityHidden {
                    throw InvalidOperationException("Tooltip owns Accessibility.Hidden; configure TooltipInput instead of changing it in ConfigureBubble")
                }
                if (bubble.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                    throw InvalidOperationException("Tooltip owns Accessibility.Role; configure TooltipInput instead of changing it in ConfigureBubble")
                }
                if bubble.Focusable != originalFocusable {
                    throw InvalidOperationException("Tooltip owns Focusable; configure TooltipInput instead of changing it in ConfigureBubble")
                }
                if bubble.HitTestSelf != originalHitTestSelf {
                    throw InvalidOperationException("Tooltip owns HitTestSelf; configure TooltipInput instead of changing it in ConfigureBubble")
                }
                if bubble.TabStop != originalTabStop {
                    throw InvalidOperationException("Tooltip owns TabStop; configure TooltipInput instead of changing it in ConfigureBubble")
                }
            }
            bubble.HitTestSelf = false
            bubble.Focusable = false
            bubble.TabStop = false
            let bubbleAccessibility = if let configured = bubble.Accessibility { Accessibility{...configured} } else { Accessibility{} }
            bubbleAccessibility.Role = AccessibilityRole.None
            bubbleAccessibility.Hidden = true
            bubble.Accessibility = bubbleAccessibility
            root.Children.Add(
                Portal{Anchor: anchor, Placement: current.Placement!!, ZIndex: current.ZIndex, Padding: gap, bubble,}
            )
        }
        return root
    }

    private func PointerEntered() {
        hovered = true
        if suppressed {
            return
        }
        if focused || visible {
            Show()
            return
        }
        CancelPending()
        if current.DelayMs!!== 0.0 {
            Show()
        } else {
            pending = current.Window!!.After(current.DelayMs!!, () -> Show())
        }
    }

    private func PointerLeft() {
        hovered = false
        suppressed = false
        CancelPending()
        if !focused {
            Hide()
        }
    }

    private func FocusEntered() {
        focused = true
        CancelPending()
        if !suppressed {
            Show()
        }
    }

    private func FocusLeft() {
        focused = false
        suppressed = false
        if !hovered {
            Hide()
        }
    }

    private func Dismiss() {
        suppressed = true
        Hide()
    }

    private func Show() {
        pending = nil
        if disposed || visible || suppressed || !anchor.IsMounted || (!hovered && !focused) {
            return
        }
        visible = true
        Rebuild()
    }

    private func Hide() {
        CancelPending()
        if !visible {
            return
        }
        visible = false
        Rebuild()
    }

    private func CancelPending() {
        pending?.Dispose()
        pending = nil
    }
}
