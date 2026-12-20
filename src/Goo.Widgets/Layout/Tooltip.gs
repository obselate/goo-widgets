package Goo.Widgets

import Goo
import System

/// Wraps a target element with a passive hover and keyboard-focus tooltip bubble.
public data struct Tooltip {
    private var key string?
    private var text string?
    private var content Blob?
    private var target Blob?
    private var placement PortalPlacement?
    private var delay TimeSpan?
    private var followCursor bool
    private var className string?
    private var style Style?
    private var bubbleStyle Style?

    /// Creates an empty tooltip.
    public init() { }

    /// Creates a tooltip with plain label text and a target element.
    public init(text string, target Blob) {
        this.text = text
        this.target = target
    }

    /// Gets the reconciliation key for the mounted tooltip cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the plain tooltip text used when Content is nil.
    public prop Text string? {
        get -> text;
        init -> text = value
    }
    /// Gets custom passive content rendered inside the tooltip bubble.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets the target element that triggers the tooltip on hover or keyboard focus.
    public prop Target Blob? {
        get -> target;
        init -> target = value
    }
    /// Gets the preferred anchor placement for the bubble. Nil defaults to Top.
    public prop Placement PortalPlacement? {
        get -> placement;
        init -> placement = value
    }
    /// Gets the hover delay before showing. Nil defaults to 500 ms. Zero shows immediately.
    public prop Delay TimeSpan? {
        get -> delay;
        init -> delay = value
    }
    /// Gets whether the tooltip positions relative to the pointer cursor while hovered instead of the target bounds.
    public prop FollowCursor bool {
        get -> followCursor;
        init -> followCursor = value
    }
    /// Gets additional theme class names applied to the target wrapper container.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through Element.Style on the target wrapper container.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through Element.Style on the tooltip bubble container.
    public prop BubbleStyle Style? {
        get -> bubbleStyle;
        init -> bubbleStyle = value
    }

    /// Mounts a stateful tooltip cell for these props.
    public func Build() Blob -> Cell.Mount[Tooltip, TooltipCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Tooltip) Blob -> widget.Build()
}

internal class TooltipCell : Cell[Tooltip], IDisposable {
    private let anchorHandle ElementHandle = ElementHandle()
    private let previewKey Func[Key, KeyModifiers, bool]
    private var previewWindow Window?
    private var timer WindowTimer?
    private var hovered bool
    private var focused bool
    private var visible bool
    private var suppressed bool
    private var disposed bool
    private var cursorPoint Point
    private var hasCursorPoint bool

    public init() {
        previewKey = (key Key, _ KeyModifiers) -> handlePreviewKey(key)
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        cancelTimer()
        bindPreview(nil)
    }

    protected override func Build() Blob {
        guard let target = Props.Target else {
            throw ArgumentException("Tooltip requires Target.")
        }
        if Props.Content == nil && String.IsNullOrWhiteSpace(Props.Text) {
            throw ArgumentException("Tooltip requires Content or Text.")
        }
        let delay = Props.Delay ?? TimeSpan.FromMilliseconds(500.0)
        if delay < TimeSpan.Zero {
            throw ArgumentOutOfRangeException("Delay", "Tooltip Delay must be nonnegative.")
        }
        if let placement = Props.Placement && !Enum.IsDefined(placement) {
            throw ArgumentOutOfRangeException("Placement")
        }

        bindPreview(visible ? Host : nil)
        let tokens = WidgetStyles.Read()

        let root = Container{
            Handle: anchorHandle,
            Position: PositionType.Relative,
            Class: Props.Class,
            Style: Props.Style,
            OnPointerEnter: (e PointerEvent) -> onPointerEnter(e),
            OnPointerMove: (e PointerEvent) -> onPointerMove(e),
            OnPointerLeave: (_ PointerEvent) -> onPointerLeave(),
            OnPointerDown: (_ PointerEvent) -> onPointerDown(),
            OnFocus: (_ FocusEvent) -> onFocus(),
            OnBlur: (_ FocusEvent) -> onBlur(),
            target,
        }
        if let element = target as Element? && element.Disabled {
            root.Add(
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
            let placement = Props.Placement ?? PortalPlacement.Top
            let bubbleStyle = Props.BubbleStyle
            let bubbleContent = Props.Content ?? Text{Content: Props.Text ?? ""}
            var cursorAnchorRect ElementRect? = nil
            if Props.FollowCursor && hovered && hasCursorPoint && anchorHandle.IsMounted {
                let box = anchorHandle.BorderBox
                let localX = cursorPoint.X - box.X
                let localY = cursorPoint.Y - box.Y
                cursorAnchorRect = ElementRect(localX - 6.0, localY - 6.0, 12.0, 18.0)
            }
            root.Add(
                tokens.PassThroughPortal(
                    () -> Portal{
                        Anchor: anchorHandle,
                        AnchorRect: cursorAnchorRect,
                        Placement: placement,
                        ZIndex: 30,
                        HitTestSelf: false,
                        Container{
                            DefaultStyle: tokens.TooltipBubbleDefault,
                            Class: "overlay",
                            Style: bubbleStyle,
                            HitTestSelf: false,
                            Focusable: false,
                            TabStop: false,
                            Accessibility: Accessibility{Role: AccessibilityRole.Tooltip, Name: Props.Text ?? ""},
                            bubbleContent,
                        },
                    }
                )
            )
        }
        return root
    }

    private func bindPreview(next Window?) {
        if previewWindow == next {
            return
        }
        if let previous = previewWindow {
            previous.Input.PreviewKeyPressed -= previewKey
        }
        previewWindow = next
        if let window = next {
            window.Input.PreviewKeyPressed += previewKey
        }
    }

    private func onPointerEnter(e PointerEvent) {
        cursorPoint = e.WindowPosition
        hasCursorPoint = true
        hovered = true
        if suppressed {
            return
        }
        if focused || visible {
            show()
            return
        }
        cancelTimer()
        let delay = Props.Delay ?? TimeSpan.FromMilliseconds(500.0)
        if delay == TimeSpan.Zero {
            show()
        } else {
            timer = After(delay, () -> show())
        }
    }

    private func onPointerMove(e PointerEvent) {
        cursorPoint = e.WindowPosition
        hasCursorPoint = true
        if Props.FollowCursor && visible {
            Rebuild()
        } else {
            SkipRebuild()
        }
    }

    private func onPointerLeave() {
        hovered = false
        suppressed = false
        cancelTimer()
        if !focused {
            hide()
        }
    }

    private func onPointerDown() {
        suppressed = true
        hide()
    }

    private func onFocus() {
        focused = true
        cancelTimer()
        if !suppressed {
            show()
        }
    }

    private func onBlur() {
        focused = false
        suppressed = false
        if !hovered {
            hide()
        }
    }

    private func handlePreviewKey(key Key) bool {
        if disposed || !visible || key != Key.Escape {
            return false
        }
        suppressed = true
        hide()
        return true
    }

    private func show() {
        timer = nil
        if disposed || visible || suppressed || !anchorHandle.IsMounted || (!hovered && !focused) {
            return
        }
        visible = true
        Rebuild()
    }

    private func hide() {
        cancelTimer()
        if !visible {
            return
        }
        visible = false
        Rebuild()
    }

    private func cancelTimer() {
        timer?.Dispose()
        timer = nil
    }
}
