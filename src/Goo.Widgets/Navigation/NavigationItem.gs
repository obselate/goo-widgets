package Goo.Widgets

import Goo

/// Describes one selectable navigation entry used in tab bars and navigation rails.
public data struct NavigationItem {
    private var id string = ""
    private var label string?
    private var icon Blob?
    private var badge string?
    private var disabled bool
    private var accessibilityName string?

    /// Creates an empty navigation item.
    public init() { }

    /// Creates a navigation item with a stable identifier, visible label, optional icon, and disabled state.
    public init(id string, label string, icon Blob? = nil, disabled bool = false) {
        this.id = id
        this.label = label
        this.icon = icon
        this.disabled = disabled
    }

    /// Gets the stable, nonempty identifier unique within the navigation widget.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets the visible label text. Nil falls back to Id.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets optional leading icon content rendered with the navigation item.
    public prop Icon Blob? {
        get -> icon;
        init -> icon = value
    }
    /// Gets optional badge text displayed alongside or over the item.
    public prop Badge string? {
        get -> badge;
        init -> badge = value
    }
    /// Gets whether this navigation item rejects user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible name override. Nil falls back to Label, then Id.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
}
