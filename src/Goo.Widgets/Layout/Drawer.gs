package Goo.Widgets

import Goo

/// Presents a slide-over side panel docked to the start or end edge, inline or as a modal overlay.
public data struct Drawer {
    private var key string?
    private var handle ElementHandle?
    private var isOpen bool
    private var fromEnd bool
    private var modal bool
    private var content Blob?
    private var onOpenChange Callback[bool]
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates an empty drawer.
    public init() { }

    /// Creates a drawer with open state, content, optional open-change callback, and edge side.
    public init(
        isOpen bool,
        content Blob,
        onOpenChange Callback[bool] = default(Callback[bool]),
        fromEnd bool = false
    ) {
        this.isOpen = isOpen
        this.content = content
        this.onOpenChange = onOpenChange
        this.fromEnd = fromEnd
    }

    /// Gets the reconciliation key for the root drawer element.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the drawer surface column.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets whether the drawer is open and visible.
    public prop Open bool {
        get -> isOpen;
        init -> isOpen = value
    }
    /// Gets whether the drawer docks to the end edge instead of the start edge.
    public prop FromEnd bool {
        get -> fromEnd;
        init -> fromEnd = value
    }
    /// Gets whether the drawer presents inside a modal portal with a scrim and focus containment.
    public prop Modal bool {
        get -> modal;
        init -> modal = value
    }
    /// Gets the content rendered inside the drawer surface.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets the callback invoked with false when a modal drawer is dismissed.
    public prop OnOpenChange Callback[bool] {
        get -> onOpenChange;
        init -> onOpenChange = value
    }
    /// Gets the accessible name for the drawer. Nil defaults to "Drawer".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional theme class names merged onto the drawer surface.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the drawer surface.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this drawer.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        if modal && !isOpen {
            return Container{Key: key, Display: Display.None, Accessibility: Accessibility{Hidden: true}}
        }

        let surface = Column{
            DefaultStyle: tokens.DrawerSurfaceDefault,
            BorderWidth: fromEnd
            ? Edges(0.0, 0.0, 0.0, tokens.BorderWidth)
            : Edges(0.0, tokens.BorderWidth, 0.0, 0.0),
            Class: WidgetStyles.MergeClass(modal ? "overlay" : "panel", className),
            BasedOn: style,
        }
        if let body = content {
            surface.Add(body)
        }

        if modal {
            surface.Handle = handle
            surface.Accessibility = Accessibility{
                Role: AccessibilityRole.Dialog,
                Modal: true,
                Name: accessibilityName ?? "Drawer",
            }
            let cb = onOpenChange
            return Portal{
                Key: key,
                DefaultStyle: tokens.ModalPortalDefault,
                Padding: 0.0,
                ZIndex: 35,
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Stretch,
                JustifyContent: fromEnd ? JustifyContent.End : JustifyContent.Start,
                FocusScope: FocusScopeOptions(true, true, nil),
                OnDismiss: cb.IsEmpty
                ? Callback[PopupDismissReason].Empty
                : Callback[PopupDismissReason]((_ PopupDismissReason) -> cb.Invoke(false)),
                surface,
            }
        }

        surface.Key = key
        surface.Handle = handle
        surface.Position = PositionType.Absolute
        surface.Top = 0.0
        surface.Bottom = 0.0
        if fromEnd {
            surface.End = 0.0
        } else {
            surface.Start = 0.0
        }
        surface.Disabled = !isOpen
        surface.Opacity = isOpen ? 1.0 : 0.0
        surface.Transform = isOpen
        ? Transform{}
        : Transform{TranslateX: (fromEnd != tokens.RightToLeft) ? Length.Percent(100.0) : Length.Percent(-100.0)}
        surface.Accessibility = Accessibility{
            Role: AccessibilityRole.Group,
            Name: accessibilityName ?? "Drawer",
            Hidden: !isOpen,
        }
        return surface
    }

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Drawer) Blob -> widget.Build()
}
