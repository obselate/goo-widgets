package Goo.Widgets

import Goo

/// Displays a controlled collapsible section whose body remains mounted while collapsed.
public data struct Disclosure {
    private var key string?
    private var handle ElementHandle?
    private var label string?
    private var header Blob?
    private var content Blob?
    private var expanded bool
    private var onExpandedChange Callback[bool]
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var headerStyle Style?
    private var contentStyle Style?

    /// Creates a collapsed disclosure section.
    public init() { }

    /// Creates a disclosure section with a label, expanded state, optional change callback, and optional body content.
    public init(
        label string,
        expanded bool,
        onExpandedChange Callback[bool] = default(Callback[bool]),
        content Blob? = nil
    ) {
        this.label = label
        this.expanded = expanded
        this.onExpandedChange = onExpandedChange
        this.content = content
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the element handle bound to the disclosure root.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the header label text used when Header is nil.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes custom header content rendered next to the disclosure chevron.
    public prop Header Blob? {
        get -> header;
        init -> header = value
    }
    /// Gets or initializes the collapsible body content kept mounted when collapsed.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets or initializes whether the content region is currently expanded.
    public prop Expanded bool {
        get -> expanded;
        init -> expanded = value
    }
    /// Gets or initializes the callback invoked with the requested expanded state when toggled.
    public prop OnExpandedChange Callback[bool] {
        get -> onExpandedChange;
        init -> onExpandedChange = value
    }
    /// Gets or initializes the spacing density for the disclosure header.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes whether toggling the disclosure header is disabled.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the accessible button name override. Nil falls back to Label.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names applied to the disclosure root.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied through BasedOn on the disclosure root.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets or initializes the style override applied through BasedOn on the header button.
    public prop HeaderStyle Style? {
        get -> headerStyle;
        init -> headerStyle = value
    }
    /// Gets or initializes the style override applied through BasedOn on the content container.
    public prop ContentStyle Style? {
        get -> contentStyle;
        init -> contentStyle = value
    }

    /// Builds a fresh Goo element tree for this disclosure section.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let cb = onExpandedChange
        let nextExpanded = !expanded

        let headerButton = Button{
            Key: "header",
            DefaultStyle: tokens.DisclosureHeaderDefault(expanded),
            Class: "ghost",
            BasedOn: tokens.DisclosureHeaderLayout(density),
            Disabled: disabled,
            Cursor: disabled ? Cursor.Default : Cursor.Pointer,
            OnClick: disabled || cb.IsEmpty ? Callback.Empty : Callback(() -> cb.Invoke(nextExpanded)),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Button,
                Name: accessibilityName ?? label ?? "",
                Expanded: expanded,
            },
            ControlGlyphs.Icon(
                expanded
                ? ControlGlyphs.ChevronDown
                : (tokens.RightToLeft ? ControlGlyphs.ChevronLeft : ControlGlyphs.ChevronRight),
                16.0
            ),
        }
        if let hs = headerStyle {
            headerButton.BasedOn = hs
        }
        if let customHeader = header {
            headerButton.Add(customHeader)
        } else if let text = label {
            headerButton.Add(Text{Content: text, FlexGrow: 1.0, FlexShrink: 1.0, MinWidth: 0.0})
        }

        let body = Container{
            Key: "content",
            DefaultStyle: tokens.DisclosureContentDefault,
            BasedOn: contentStyle,
            Display: expanded ? Display.Flex : Display.None,
            Accessibility: Accessibility{Role: AccessibilityRole.Group, Hidden: !expanded},
        }
        if let bodyContent = content {
            body.Add(bodyContent)
        }

        return Column{
            Key: key,
            Handle: handle,
            DefaultStyle: tokens.DisclosureRootDefault,
            Class: WidgetStyles.MergeClass("card", className),
            BasedOn: style,
            headerButton,
            body,
        }
    }

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Disclosure) Blob -> widget.Build()
}
