package Goo.Widgets

/// Selects absolute control spacing and target sizes.
public enum Density {
    /// Uses standard control spacing and target sizes.
    Standard;
    /// Uses reduced spacing and target sizes.
    Compact;
    /// Uses increased spacing and target sizes.
    Comfortable;
    /// Uses larger touch-oriented spacing and target sizes.
    Touch
}

/// Selects a semantic color family resolved through the active theme.
public enum Tone {
    /// Uses the neutral surface and text palette.
    Neutral;
    /// Uses the informational accent palette.
    Info;
    /// Uses the positive confirmation palette.
    Success;
    /// Uses the cautionary warning palette.
    Warning;
    /// Uses the destructive or error palette.
    Danger
}

/// Describes an operational or presence state for status indicators and avatars.
public enum StatusState {
    /// Indicates no active work.
    Idle;
    /// Indicates work in progress.
    Running;
    /// Indicates work waiting on a prerequisite.
    Waiting;
    /// Indicates successful completion.
    Done;
    /// Indicates unsuccessful completion.
    Failed;
    /// Indicates an unavailable or offline state.
    Offline
}

/// Selects how items can be selected in list, tree, and grid widgets.
public enum SelectionMode {
    /// Disables item selection.
    None;
    /// Allows at most one item to be selected at a time.
    Single;
    /// Allows multiple items to be selected at once.
    Multiple
}

/// Specifies the sort direction of a column.
public enum SortDirection {
    /// No active sort order.
    None;
    /// Sorts values in ascending order.
    Ascending;
    /// Sorts values in descending order.
    Descending
}
