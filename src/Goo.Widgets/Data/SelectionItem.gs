package Goo.Widgets

import Goo

/// Represents one selectable item in a searchable or virtualized list.
public data struct SelectionItem {
    private var id string = ""
    private var label string?
    private var detail string?
    private var leading Blob?
    private var disabled bool

    /// Initializes an empty selection item.
    public init() { }

    /// Initializes a selection item with an identifier, optional label, detail text, and disabled state.
    public init(id string, label string? = nil, detail string? = nil, disabled bool = false) {
        this.id = id ?? ""
        this.label = label
        this.detail = detail
        this.disabled = disabled
    }

    /// Gets or initializes the stable item identifier.
    public prop Id string {
        get -> id;
        init -> id = value ?? ""
    }
    /// Gets or initializes the primary display text.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes optional secondary text included in search filtering.
    public prop Detail string? {
        get -> detail;
        init -> detail = value
    }
    /// Gets or initializes optional leading content rendered before the label.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes whether this item rejects selection while staying visible.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
}
