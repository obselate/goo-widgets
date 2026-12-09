package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Presents an anchored or window-positioned popup panel in the window overlay.
public data struct Popover {
    private var key string?
    private var handle ElementHandle?
    private var isOpen bool
    private var anchor ElementHandle?
    private var anchorRect ElementRect?
    private var windowPoint Point?
    private var placement PortalPlacement?
    private var dismissOnOutsideClick bool?
    private var takeFocus bool?
    private var initialFocus ElementHandle?
    private var role AccessibilityRole?
    private var content Blob?
    private var overlays IReadOnlyList[Blob]?
    private var onOpenChange Callback[bool]
    private var onDismiss Callback[PopupDismissReason]
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates an empty popover.
    public init() { }

    /// Creates a popover with open state, anchor handle, content, and an optional open-change callback.
    public init(
        isOpen bool,
        anchor ElementHandle?,
        content Blob,
        onOpenChange Callback[bool] = default(Callback[bool])
    ) {
        this.isOpen = isOpen
        this.anchor = anchor
        this.content = content
        this.onOpenChange = onOpenChange
    }

    /// Gets the reconciliation key for the mounted popover cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the popup panel container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets whether the popover is currently open.
    public prop Open bool {
        get -> isOpen;
        init -> isOpen = value
    }
    /// Gets the anchor element handle. Supply exactly one of Anchor or WindowPoint when open.
    public prop Anchor ElementHandle? {
        get -> anchor;
        init -> anchor = value
    }
    /// Gets an optional sub-rectangle in Anchor border-box coordinates to place against.
    public prop AnchorRect ElementRect? {
        get -> anchorRect;
        init -> anchorRect = value
    }
    /// Gets a window-coordinate anchor point. Supply exactly one of Anchor or WindowPoint when open.
    public prop WindowPoint Point? {
        get -> windowPoint;
        init -> windowPoint = value
    }
    /// Gets the preferred anchor-relative placement. Nil uses BottomStart.
    public prop Placement PortalPlacement? {
        get -> placement;
        init -> placement = value
    }
    /// Gets whether clicking outside the panel dismisses the popover. Nil defaults to true.
    public prop DismissOnOutsideClick bool? {
        get -> dismissOnOutsideClick;
        init -> dismissOnOutsideClick = value
    }
    /// Gets whether opening the popover starts a focus scope. Nil defaults to true.
    public prop TakeFocus bool? {
        get -> takeFocus;
        init -> takeFocus = value
    }
    /// Gets the optional initial focus target when TakeFocus is enabled.
    public prop InitialFocus ElementHandle? {
        get -> initialFocus;
        init -> initialFocus = value
    }
    /// Gets the accessibility role for the panel container. Nil defaults to Group.
    public prop Role AccessibilityRole? {
        get -> role;
        init -> role = value
    }
    /// Gets the main content rendered inside the popup panel.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets additional overlay elements appended inside the portal after the panel.
    public prop Overlays IReadOnlyList[Blob]? {
        get -> overlays;
        init -> overlays = value
    }
    /// Gets the callback invoked with false when the popover requests dismissal.
    public prop OnOpenChange Callback[bool] {
        get -> onOpenChange;
        init -> onOpenChange = value
    }
    /// Gets the callback invoked with the dismissal reason when the popover requests dismissal.
    public prop OnDismiss Callback[PopupDismissReason] {
        get -> onDismiss;
        init -> onDismiss = value
    }
    /// Gets the accessible name for the popup panel.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional theme class names merged onto the popup panel.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the popup panel.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Mounts a stateful popover cell for these props.
    public func Build() Blob -> Cell.Mount[Popover, PopoverCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Popover) Blob -> widget.Build()
}

internal class PopoverCell : Cell[Popover], IDisposable {
    private var subscribedAnchor ElementHandle?
    private var anchorWasMounted bool
    private var anchorDismissed bool
    private var previewWindow Window?
    private let previewKey Func[Key, KeyModifiers, bool]
    private var disposed bool

    public init() {
        previewKey = (key Key, _ KeyModifiers) -> handlePreviewKey(key)
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        bindAnchor(nil)
        bindPreview(nil)
    }

    protected override func Build() Blob {
        if !Props.Open {
            bindAnchor(nil)
            bindPreview(nil)
            anchorWasMounted = false
            anchorDismissed = false
            return Container{Display: Display.None, Accessibility: Accessibility{Hidden: true}}
        }

        if (Props.Anchor != nil) == (Props.WindowPoint != nil) {
            throw ArgumentException("An open Popover requires exactly one Anchor or WindowPoint.")
        }
        if let pt = Props.WindowPoint {
            if !Double.IsFinite(pt.X) || !Double.IsFinite(pt.Y) {
                throw ArgumentOutOfRangeException("WindowPoint")
            }
        }
        if let rect = Props.AnchorRect {
            if !Double.IsFinite(rect.X)
            || !Double.IsFinite(rect.Y)
            || !Double.IsFinite(rect.Width)
            || !Double.IsFinite(rect.Height)
            || rect.Width < 0.0
            || rect.Height < 0.0 {
                throw ArgumentOutOfRangeException("AnchorRect")
            }
        }
        if let placement = Props.Placement && !Enum.IsDefined(placement) {
            throw ArgumentOutOfRangeException("Placement")
        }

        let tokens = WidgetStyles.Read()
        let dismissOutside = Props.DismissOnOutsideClick ?? true
        let takeFocus = Props.TakeFocus ?? true
        bindAnchor(Props.Anchor)
        if let anchor = Props.Anchor && anchor.IsMounted {
            anchorWasMounted = true
        }
        bindPreview(!takeFocus || !dismissOutside ? Host : nil)

        let panel = Container{
            Key: "panel",
            Handle: Props.Handle,
            DefaultStyle: tokens.OverlaySurfaceDefault,
            Class: WidgetStyles.MergeClass("overlay", Props.Class),
            BasedOn: Props.Style,
            Accessibility: Accessibility{
                Role: Props.Role ?? AccessibilityRole.Group,
                Name: Props.AccessibilityName ?? "",
            },
        }
        if let body = Props.Content {
            panel.Add(body)
        }

        if dismissOutside {
            return buildPortal(panel, true, takeFocus)
        }
        return tokens.PassThroughPortal(() -> buildPortal(panel, false, takeFocus))
    }

    private func buildPortal(panel Container, dismissOutside bool, takeFocus bool) Blob {
        let portal = Portal{ZIndex: 20}
        if let anchor = Props.Anchor {
            portal.Anchor = anchor
            portal.AnchorRect = Props.AnchorRect
            portal.Placement = Props.Placement ?? PortalPlacement.BottomStart
            portal.HideWhenAnchorClipped = true
        } else if let pt = Props.WindowPoint {
            portal.Position = PositionType.Absolute
            portal.Left = pt.X
            portal.Top = pt.Y
        }
        if takeFocus {
            portal.FocusScope = FocusScopeOptions(false, true, Props.InitialFocus)
        }
        if dismissOutside {
            portal.Scrim = Color.Transparent
            portal.OnDismiss = Callback[PopupDismissReason]((reason PopupDismissReason) -> handlePortalDismiss(reason))
        }
        portal.Add(panel)
        if let overlays = Props.Overlays {
            for overlay in overlays {
                portal.Add(overlay)
            }
        }
        return portal
    }

    private func bindAnchor(next ElementHandle?) {
        if subscribedAnchor == next {
            return
        }
        if let previous = subscribedAnchor {
            previous.MetricsChanged -= handleAnchorMetrics
        }
        subscribedAnchor = next
        anchorWasMounted = false
        anchorDismissed = false
        if let handle = next {
            handle.MetricsChanged += handleAnchorMetrics
            if handle.IsMounted {
                anchorWasMounted = true
            }
        }
    }

    private func bindPreview(next Window?) {
        if previewWindow == next {
            return
        }
        if let previous = previewWindow {
            previous.PreviewKeyPressed -= previewKey
        }
        previewWindow = next
        if let window = next {
            window.PreviewKeyPressed += previewKey
        }
    }

    private func handleAnchorMetrics(metrics ElementMetrics) {
        if disposed || !Props.Open {
            return
        }
        if !metrics.IsMounted {
            if anchorWasMounted && !anchorDismissed {
                anchorDismissed = true
                handlePortalDismiss(PopupDismissReason.OwnerHidden)
            }
            return
        }
        anchorWasMounted = true
    }

    private func handlePreviewKey(key Key) bool {
        if disposed || !Props.Open || key != Key.Escape {
            return false
        }
        handlePortalDismiss(PopupDismissReason.Escape)
        return true
    }

    private func handlePortalDismiss(reason PopupDismissReason) {
        if disposed || !Props.Open {
            return
        }
        let dismissOutside = Props.DismissOnOutsideClick ?? true
        if reason == PopupDismissReason.OutsideInteraction && !dismissOutside {
            return
        }
        Props.OnDismiss.Invoke(reason)
        Props.OnOpenChange.Invoke(false)
    }
}
