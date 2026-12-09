package Goo.Widgets

import Goo
import System

/// Displays a semantic list row with optional leading, caption, trailing, and hover-gated action slots.
public data struct ListRow {
    private var key string?
    private var handle ElementHandle?
    private var leading Blob?
    private var title string?
    private var caption string?
    private var trailing Blob?
    private var actions Blob?
    private var showActionsOnHover bool?
    private var selected bool
    private var density Density
    private var disabled bool
    private var onClick Callback
    private var onInvoke Callback
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates an empty list row.
    public init() { }

    /// Creates a list row with a title, optional caption, and optional click callback.
    public init(title string, caption string? = nil, onClick Callback = default(Callback)) {
        this.title = title
        this.caption = caption
        this.onClick = onClick
    }

    /// Gets or initializes the reconciliation key for the mounted row cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the element handle bound to the row root.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes optional leading content rendered before the title stack.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes the primary row title text.
    public prop Title string? {
        get -> title;
        init -> title = value
    }
    /// Gets or initializes optional secondary caption text rendered below the title.
    public prop Caption string? {
        get -> caption;
        init -> caption = value
    }
    /// Gets or initializes optional trailing content rendered after the title stack.
    public prop Trailing Blob? {
        get -> trailing;
        init -> trailing = value
    }
    /// Gets or initializes optional action controls rendered at the end of the row.
    public prop Actions Blob? {
        get -> actions;
        init -> actions = value
    }
    /// Gets or initializes whether Actions wait for hover, focus, selection, or touch. Nil defaults to true.
    public prop ShowActionsOnHover bool? {
        get -> showActionsOnHover;
        init -> showActionsOnHover = value
    }
    /// Gets or initializes whether the row is selected.
    public prop Selected bool {
        get -> selected;
        init -> selected = value
    }
    /// Gets or initializes the spacing density for the row.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes whether user interaction is rejected.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the callback invoked on click or Space activation.
    public prop OnClick Callback {
        get -> onClick;
        init -> onClick = value
    }
    /// Gets or initializes the callback invoked on double-click or Enter activation.
    public prop OnInvoke Callback {
        get -> onInvoke;
        init -> onInvoke = value
    }
    /// Gets or initializes the accessible name override. Nil falls back to Title.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names applied to the row root.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied through BasedOn on the row root.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Mounts a stateful list row cell for these props.
    public func Build() Blob -> Cell.Mount[ListRow, ListRowCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget ListRow) Blob -> widget.Build()
}

internal class ListRowCell : Cell[ListRow] {
    private var hovered bool
    private var focused bool
    private var touch bool
    private var pointerFromChild bool
    private var lastClickCount int32

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        let interactive = !props.Disabled && (!props.OnClick.IsEmpty || !props.OnInvoke.IsEmpty)

        let root = Row{
            Handle: props.Handle,
            DefaultStyle: tokens.ListRowDefault(props.Selected),
            Class: WidgetStyles.MergeClasses("row", props.Selected ? "selected" : nil, props.Class),
            BasedOn: tokens.ListRowLayout(props.Density),
            Disabled: props.Disabled,
            Focusable: interactive,
            Cursor: interactive ? Cursor.Pointer : Cursor.Default,
            OnPointerEnter: (e PointerEvent) -> handlePointerEnter(e),
            OnPointerLeave: (e PointerEvent) -> handlePointerLeave(e),
            OnPointerDown: (e PointerEvent) -> handlePointerDown(e),
            OnPointerUp: (e PointerEvent) -> handlePointerUp(e),
            OnFocus: (e FocusEvent) -> handleFocus(e),
            OnBlur: (e FocusEvent) -> handleBlur(e),
            OnClick: interactive ? Callback(() -> handleClick()) : Callback.Empty,
            OnKeyDown: (e KeyEvent) -> handleKeyDown(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.ListItem,
                Name: props.AccessibilityName ?? props.Title ?? "",
                Selected: props.Selected,
            },
        }
        if let s = props.Style {
            root.BasedOn = s
        }

        if let leading = props.Leading {
            root.Add(leading)
        }

        let content = Column{FlexGrow: 1.0, FlexShrink: 1.0, MinWidth: 0.0, Gap: tokens.Spacing * 0.5}
        if let title = props.Title {
            content.Add(Text{Content: title, TextWrap: TextWrap.NoWrap, TextTrimming: TextTrimming.Ellipsis,})
        }
        if let caption = props.Caption {
            content.Add(Text{Content: caption, DefaultStyle: tokens.MutedTextDefault, Class: "muted"})
        }
        root.Add(content)

        if let trailing = props.Trailing {
            root.Add(trailing)
        }

        let showActions = !(props.ShowActionsOnHover ?? true) || props.Selected || hovered || focused || touch
        if showActions {
            if let actions = props.Actions {
                root.Add(
                    Row{
                        AlignItems: AlignItems.Center,
                        Gap: tokens.Spacing,
                        OnKeyDown: (e KeyEvent) -> handleActionsKeyDown(e),
                        actions,
                    }
                )
            }
        }

        return root
    }

    private func handlePointerEnter(e PointerEvent) {
        if !hovered {
            hovered = true
            if Props.Actions != nil && (Props.ShowActionsOnHover ?? true) {
                Rebuild()
            }
        }
    }

    private func handlePointerLeave(e PointerEvent) {
        if hovered {
            hovered = false
            if Props.Actions != nil && (Props.ShowActionsOnHover ?? true) {
                Rebuild()
            }
        }
    }

    private func handlePointerDown(e PointerEvent) {
        if e.Device == PointerDevice.Touch && !touch {
            touch = true
            if Props.Actions == nil || !(Props.ShowActionsOnHover ?? true) {
                SkipRebuild()
            }
            return
        }
        SkipRebuild()
    }

    private func handlePointerUp(e PointerEvent) {
        pointerFromChild = e.IsFromInteractiveChild
        lastClickCount = e.ClickCount
        SkipRebuild()
    }

    private func handleFocus(e FocusEvent) {
        if !focused {
            focused = true
            if Props.Actions == nil || !(Props.ShowActionsOnHover ?? true) {
                SkipRebuild()
            }
            return
        }
        SkipRebuild()
    }

    private func handleBlur(e FocusEvent) {
        if focused {
            focused = false
            if Props.Actions == nil || !(Props.ShowActionsOnHover ?? true) {
                SkipRebuild()
            }
            return
        }
        SkipRebuild()
    }

    private func handleClick() {
        SkipRebuild()
        if pointerFromChild || Props.Disabled {
            return
        }
        Props.OnClick.Invoke()
        if lastClickCount == 2 {
            Props.OnInvoke.Invoke()
        }
    }

    private func handleKeyDown(e KeyEvent) bool {
        if Props.Disabled || (Props.OnClick.IsEmpty && Props.OnInvoke.IsEmpty) || e.Modifiers.HasCtrl
        || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key == Key.Enter || e.Key == Key.KeypadEnter {
            if !Props.OnInvoke.IsEmpty {
                Props.OnInvoke.Invoke()
            } else {
                Props.OnClick.Invoke()
            }
            e.PreventDefault()
            e.StopPropagation()
            return true
        }
        if e.Key == Key.Space {
            Props.OnClick.Invoke()
            e.PreventDefault()
            e.StopPropagation()
            return true
        }
        return false
    }

    private func handleActionsKeyDown(e KeyEvent) bool {
        if e.Key == Key.Enter || e.Key == Key.KeypadEnter || e.Key == Key.Space {
            e.StopPropagation()
        }
        return false
    }
}
