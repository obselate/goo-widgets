package Goo.Widgets

import Goo
import System

/// A centered empty state displaying an optional icon, heading, description, and action.
public data struct EmptyState {
    private var key string?
    private var handle ElementHandle?
    private var icon Blob?
    private var title string?
    private var description string?
    private var action Blob?
    private var headingLevel int32?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes an empty state.
    public init() { }

    /// Initializes an empty state with a title, optional description, and optional action.
    public init(title string, description string? = nil, action Blob? = nil) {
        this.title = title
        this.description = description
        this.action = action
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the mounted element handle.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the optional leading icon or illustration.
    public prop Icon Blob? {
        get -> icon;
        init -> icon = value
    }
    /// Gets or initializes the primary heading text.
    public prop Title string? {
        get -> title;
        init -> title = value
    }
    /// Gets or initializes the optional supporting description text.
    public prop Description string? {
        get -> description;
        init -> description = value
    }
    /// Gets or initializes the optional action element.
    public prop Action Blob? {
        get -> action;
        init -> action = value
    }
    /// Gets or initializes the heading level (1 through 6). Nil defaults to 2.
    public prop HeadingLevel int32? {
        get -> headingLevel;
        init -> headingLevel = value
    }
    /// Gets or initializes the accessible name override.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override layered over the default style and theme classes.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this empty state.
    public func Build() Blob {
        let level = headingLevel ?? 2
        if level < 1 || level > 6 {
            throw ArgumentOutOfRangeException("HeadingLevel")
        }
        let tokens = WidgetStyles.Read()
        let root = Column{
            Key: key,
            Handle: handle,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            DefaultStyle: tokens.EmptyStateDefault,
            Class: className,
            BasedOn: style,
            Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: accessibilityName ?? title ?? ""},
        }
        if let iconSlot = icon {
            root.Add(iconSlot)
        }
        if let heading = title {
            root.Add(
                Text{
                    Content: heading,
                    DefaultStyle: tokens.HeadingTextDefault,
                    Accessibility: Accessibility{Role: AccessibilityRole.Heading, Name: heading, Level: level},
                }
            )
        }
        if let copy = description {
            root.Add(Text{Content: copy, DefaultStyle: tokens.MutedTextDefault, Class: "muted",})
        }
        if let actionSlot = action {
            root.Add(actionSlot)
        }
        return root
    }

    /// Converts an empty state into a Goo element tree.
    public func operator implicit(widget EmptyState) Blob -> widget.Build()
}
