package Goo.Widgets

import Goo
import System

/// Displays a rich interactive card anchored to a target element on hover, focus, or touch press.
public data struct HoverCard {
    private var key string?
    private var target Blob?
    private var content Blob?
    private var placement PortalPlacement?
    private var openDelayMs float64?
    private var closeDelayMs float64?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates an empty hover card.
    public init() { }

    /// Creates a hover card with a target element and card content.
    public init(target Blob, content Blob) {
        this.target = target
        this.content = content
    }

    /// Gets the reconciliation key for the mounted hover card cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the target element that triggers and anchors the hover card.
    public prop Target Blob? {
        get -> target;
        init -> target = value
    }
    /// Gets the rich content rendered inside the hover card popup.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets the preferred anchor-relative placement. Nil defaults to BottomStart.
    public prop Placement PortalPlacement? {
        get -> placement;
        init -> placement = value
    }
    /// Gets the hover delay in milliseconds before opening. Nil defaults to 500. Zero opens immediately.
    public prop OpenDelayMs float64? {
        get -> openDelayMs;
        init -> openDelayMs = value
    }
    /// Gets the delay in milliseconds after leaving both target and card before closing. Nil defaults to 300.
    public prop CloseDelayMs float64? {
        get -> closeDelayMs;
        init -> closeDelayMs = value
    }
    /// Gets the accessible name for the card panel.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional theme class names merged onto the card panel.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the card panel.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Mounts a stateful hover card cell for these props.
    public func Build() Blob -> Cell.Mount[HoverCard, HoverCardCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget HoverCard) Blob -> widget.Build()
}

internal class HoverCardCell : Cell[HoverCard], IDisposable {
    private let anchorHandle ElementHandle = ElementHandle()
    private var timer WindowTimer?
    private var isOpen bool
    private var pinned bool
    private var targetHover bool
    private var cardHover bool
    private var targetFocus bool
    private var cardFocus bool
    private var disposed bool

    public init() { }

    public func Dispose() {
        disposed = true
        cancelTimer()
    }

    protected override func Build() Blob {
        guard let target = Props.Target, let content = Props.Content else {
            throw ArgumentException("HoverCard requires Target and Content.")
        }
        let openDelay = Props.OpenDelayMs ?? 500.0
        let closeDelay = Props.CloseDelayMs ?? 300.0
        if !Double.IsFinite(openDelay) || openDelay < 0.0 {
            throw ArgumentOutOfRangeException("OpenDelayMs", "HoverCard OpenDelayMs must be finite and nonnegative.")
        }
        if !Double.IsFinite(closeDelay) || closeDelay < 0.0 {
            throw ArgumentOutOfRangeException("CloseDelayMs", "HoverCard CloseDelayMs must be finite and nonnegative.")
        }
        if let placement = Props.Placement && !Enum.IsDefined(placement) {
            throw ArgumentOutOfRangeException("Placement")
        }

        return Container{
            Handle: anchorHandle,
            HitTestSelf: false,
            OnPointerEnter: (_ PointerEvent) -> targetEnter(),
            OnPointerLeave: (_ PointerEvent) -> targetLeave(),
            OnPointerUp: (e PointerEvent) -> targetPointerUp(e),
            OnFocus: (_ FocusEvent) -> targetFocusIn(),
            OnBlur: (_ FocusEvent) -> targetFocusOut(),
            target,
            Popover{
                Key: "card",
                Open: isOpen,
                Anchor: anchorHandle,
                Placement: Props.Placement ?? PortalPlacement.BottomStart,
                DismissOnOutsideClick: pinned,
                TakeFocus: false,
                AccessibilityName: Props.AccessibilityName,
                Class: Props.Class,
                Style: Props.Style,
                OnOpenChange: Callback[bool]((next bool) -> onPopoverOpenChange(next)),
                Content: Container{
                    OnPointerEnter: (_ PointerEvent) -> cardEnter(),
                    OnPointerLeave: (_ PointerEvent) -> cardLeave(),
                    OnFocus: (_ FocusEvent) -> cardFocusIn(),
                    OnBlur: (_ FocusEvent) -> cardFocusOut(),
                    content,
                },
            }.Build(),
        }
    }

    private func targetEnter() {
        targetHover = true
        updateState()
    }

    private func targetLeave() {
        targetHover = false
        updateState()
    }

    private func cardEnter() {
        cardHover = true
        updateState()
    }

    private func cardLeave() {
        cardHover = false
        updateState()
    }

    private func targetFocusIn() {
        targetFocus = true
        updateState()
    }

    private func targetFocusOut() {
        targetFocus = false
        updateState()
    }

    private func cardFocusIn() {
        cardFocus = true
        updateState()
    }

    private func cardFocusOut() {
        cardFocus = false
        updateState()
    }

    private func targetPointerUp(e PointerEvent) {
        if e.Device != PointerDevice.Touch {
            return
        }
        cancelTimer()
        pinned = true
        isOpen = true
        Rebuild()
    }

    private func onPopoverOpenChange(next bool) {
        if !next {
            cancelTimer()
            isOpen = false
            pinned = false
            cardHover = false
            cardFocus = false
            Rebuild()
        }
    }

    private func updateState() {
        cancelTimer()
        if disposed || pinned {
            return
        }
        let active = targetHover || cardHover || targetFocus || cardFocus
        if active == isOpen {
            return
        }
        if active {
            let openDelay = Props.OpenDelayMs ?? 500.0
            if targetFocus || cardFocus || openDelay == 0.0 {
                setOpen(true)
            } else {
                timer = After(openDelay, () -> setOpen(true))
            }
        } else {
            let closeDelay = Props.CloseDelayMs ?? 300.0
            if closeDelay == 0.0 {
                setOpen(false)
            } else {
                timer = After(closeDelay, () -> setOpen(false))
            }
        }
    }

    private func setOpen(next bool) {
        timer = nil
        if disposed || isOpen == next {
            return
        }
        isOpen = next
        if !next {
            cardHover = false
            cardFocus = false
        }
        Rebuild()
    }

    private func cancelTimer() {
        timer?.Dispose()
        timer = nil
    }
}
