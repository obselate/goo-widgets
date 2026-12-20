package Goo.Widgets

import Goo

/// Displays an application header bar with leading, title, subtitle, and trailing slots.
public data struct AppBar {
    private var key string?
    private var handle ElementHandle?
    private var leading Blob?
    private var title string?
    private var subtitle string?
    private var trailing Blob?
    private var headingLevel int32?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates an empty application bar.
    public init() { }

    /// Creates an application bar with a title and optional leading and trailing slots.
    public init(title string, leading Blob? = nil, trailing Blob? = nil) {
        this.title = title
        this.leading = leading
        this.trailing = trailing
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the element handle bound to the bar root.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes optional leading content rendered before the title stack.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes the primary heading text.
    public prop Title string? {
        get -> title;
        init -> title = value
    }
    /// Gets or initializes optional secondary subtitle text rendered below the title.
    public prop Subtitle string? {
        get -> subtitle;
        init -> subtitle = value
    }
    /// Gets or initializes optional trailing content rendered at the end of the bar.
    public prop Trailing Blob? {
        get -> trailing;
        init -> trailing = value
    }
    /// Gets or initializes the accessible heading level for Title. Nil uses 1.
    public prop HeadingLevel int32? {
        get -> headingLevel;
        init -> headingLevel = value
    }
    /// Gets or initializes the accessible group name override. Nil falls back to Title.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names applied to the bar root.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied through Element.Style on the bar root.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this application bar.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let level = headingLevel ?? 1
        let root = Row{
            Key: key,
            Handle: handle,
            DefaultStyle: tokens.AppBarDefault,
            Class: WidgetStyles.MergeClass("panel", className),
            Style: style,
            Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: accessibilityName ?? title ?? ""},
        }
        if let leadingSlot = leading {
            root.Add(leadingSlot)
        }
        let middle = Column{FlexGrow: 1.0, FlexShrink: 1.0, MinWidth: 0.0}
        if let titleText = title {
            middle.Add(
                Text{
                    Content: titleText,
                    DefaultStyle: tokens.HeadingTextDefault,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                    Accessibility: Accessibility{Role: AccessibilityRole.Heading, Name: titleText, Level: level},
                }
            )
        }
        if let sub = subtitle {
            middle.Add(
                Text{
                    Content: sub,
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                }
            )
        }
        root.Add(middle)
        if let trailingSlot = trailing {
            root.Add(trailingSlot)
        }
        return root
    }

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget AppBar) Blob -> widget.Build()
}
