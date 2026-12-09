package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// A button, split button, or custom trigger that opens a Menu with controlled or uncontrolled visibility.
public data struct MenuButton {
    private var key string?
    private var handle ElementHandle?
    private var content string?
    private var trigger Blob?
    private var leading Blob?
    private var trailing Blob?
    private var variant ButtonVariant
    private var density Density
    private var loading bool
    private var disabled bool
    private var onPrimaryClick Callback
    private var arrowAccessibilityName string?
    private var items IReadOnlyList[MenuItem]?
    private var isOpen bool?
    private var placement PortalPlacement?
    private var onSelect Callback[string]
    private var onOpenChange Callback[bool]
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var menuStyle Style?

    /// Initializes an empty menu button.
    public init() { }

    /// Initializes a menu button with label text, menu items, an optional selection callback, and a visual variant.
    public init(
        content string,
        items IReadOnlyList[MenuItem],
        onSelect Callback[string] = default(Callback[string]),
        variant ButtonVariant = ButtonVariant.Default
    ) {
        this.content = content
        this.items = items
        this.onSelect = onSelect
        this.variant = variant
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the mounted element handle for the menu trigger.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the visible trigger button label text.
    public prop Content string? {
        get -> content;
        init -> content = value
    }
    /// Gets or initializes custom trigger content wrapped in an interactive button.
    public prop Trigger Blob? {
        get -> trigger;
        init -> trigger = value
    }
    /// Gets or initializes optional leading content placed before the button label.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes optional trailing content placed after the button label. Nil uses a downward chevron.
    public prop Trailing Blob? {
        get -> trailing;
        init -> trailing = value
    }
    /// Gets or initializes the visual button variant.
    public prop Variant ButtonVariant {
        get -> variant;
        init -> variant = value
    }
    /// Gets or initializes the control density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes whether the button shows a loading state and rejects activation.
    public prop Loading bool {
        get -> loading;
        init -> loading = value
    }
    /// Gets or initializes whether the trigger rejects input and renders disabled styling.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the primary action callback. Setting a nonempty callback renders a split button.
    public prop OnPrimaryClick Callback {
        get -> onPrimaryClick;
        init -> onPrimaryClick = value
    }
    /// Gets or initializes the accessible name for the split-button dropdown arrow segment.
    public prop ArrowAccessibilityName string? {
        get -> arrowAccessibilityName;
        init -> arrowAccessibilityName = value
    }
    /// Gets or initializes the menu items displayed when open.
    public prop Items IReadOnlyList[MenuItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets or initializes the controlled open state. Nil uses uncontrolled state when OnOpenChange is also empty.
    public prop Open bool? {
        get -> isOpen;
        init -> isOpen = value
    }
    /// Gets or initializes the preferred placement for the attached menu.
    public prop Placement PortalPlacement? {
        get -> placement;
        init -> placement = value
    }
    /// Gets or initializes the callback invoked with the activated menu item identifier.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets or initializes the callback invoked when the menu requests an open-state change.
    public prop OnOpenChange Callback[bool] {
        get -> onOpenChange;
        init -> onOpenChange = value
    }
    /// Gets or initializes the accessible name override for the trigger.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names for the trigger.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied to the trigger.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets or initializes the style override applied to the attached menu panel.
    public prop MenuStyle Style? {
        get -> menuStyle;
        init -> menuStyle = value
    }

    /// Mounts a stateful menu button cell for these props.
    public func Build() Blob -> Cell.Mount[MenuButton, MenuButtonCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget MenuButton) Blob -> widget.Build()
}

internal class MenuButtonCell : Cell[MenuButton] {
    private var localOpen bool
    private var initialFocusId string?
    private let internalHandle ElementHandle = ElementHandle()

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        let effectiveDisabled = props.Disabled || props.Loading
        let isControlled = props.Open != nil || !props.OnOpenChange.IsEmpty
        let isOpen = !effectiveDisabled && (isControlled ? props.Open == true : localOpen)
        let effectiveHandle = props.Handle ?? internalHandle

        let triggerNode Blob = if let customTrigger = props.Trigger {
            buildCustomTrigger(customTrigger, effectiveHandle, effectiveDisabled, isOpen, tokens)
        } else if !props.OnPrimaryClick.IsEmpty {
            buildSplitTrigger(effectiveHandle, effectiveDisabled, isOpen, tokens)
        } else {
            buildStandardTrigger(effectiveHandle, effectiveDisabled, isOpen)
        }

        let menu = Menu{
            Key: "menu",
            Open: isOpen,
            Anchor: effectiveHandle,
            Placement: props.Placement ?? PortalPlacement.BottomStart,
            InitialFocusId: initialFocusId,
            Items: props.Items,
            OnSelect: props.OnSelect,
            OnOpenChange: Callback[bool]((next bool) -> setOpen(next)),
            AccessibilityName: props.AccessibilityName ?? props.Content ?? "Menu",
            Style: props.MenuStyle,
        }.Build()

        return Container{
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            FlexShrink: 0.0,
            MinWidth: 0.0,
            triggerNode,
            menu,
        }
    }

    private func buildCustomTrigger(
        customTrigger Blob,
        effectiveHandle ElementHandle,
        effectiveDisabled bool,
        isOpen bool,
        tokens WidgetTokens
    ) Blob -> Button{
        Key: "trigger",
        Handle: effectiveHandle,
        DefaultStyle: Style{
            Padding: 0.0,
            BorderWidth: 0.0,
            BorderRadius: 0.0,
            BackgroundColor: Color.Transparent,
            BoxShadows: []BoxShadow{},
            HoverStyle: Style{BackgroundColor: Color.Transparent},
            ActiveStyle: Style{BackgroundColor: Color.Transparent},
            FocusStyle: tokens.FocusStyle,
        },
        Class: Props.Class,
        BasedOn: Props.Style,
        Disabled: effectiveDisabled,
        Focusable: !effectiveDisabled,
        Cursor: effectiveDisabled ? Cursor.Default : Cursor.Pointer,
        OnClick: effectiveDisabled ? Callback.Empty : Callback(() -> toggle()),
        OnKeyDown: (e KeyEvent) -> handleTriggerKey(e),
        Accessibility: Accessibility{
            Role: AccessibilityRole.Button,
            Name: Props.AccessibilityName ?? Props.Content ?? "Menu",
            HasPopup: true,
            Expanded: isOpen,
        },
        customTrigger,
    }

    private func buildSplitTrigger(
        effectiveHandle ElementHandle,
        effectiveDisabled bool,
        isOpen bool,
        tokens WidgetTokens
    ) Blob {
        let primaryBuilt = ActionButton{
            Key: "primary",
            Content: Props.Content,
            Variant: Props.Variant,
            Density: Props.Density,
            Leading: Props.Leading,
            Trailing: Props.Trailing,
            Loading: Props.Loading,
            Disabled: Props.Disabled,
            OnClick: Props.OnPrimaryClick,
            AccessibilityName: Props.AccessibilityName,
            Class: Props.Class,
            Style: Props.Style,
        }.Build()
        if let primary = primaryBuilt as Button {
            if tokens.RightToLeft {
                primary.BorderTopLeftRadius = 0.0
                primary.BorderBottomLeftRadius = 0.0
            } else {
                primary.BorderTopRightRadius = 0.0
                primary.BorderBottomRightRadius = 0.0
            }
        }

        let arrowName = Props.ArrowAccessibilityName ?? "More actions"
        let chevronBuilt = ActionButton{
            Key: "chevron",
            Handle: effectiveHandle,
            Variant: Props.Variant,
            Density: Props.Density,
            Leading: ControlGlyphs.Icon(ControlGlyphs.ChevronDown, 16.0),
            Disabled: effectiveDisabled,
            OnClick: effectiveDisabled ? Callback.Empty : Callback(() -> toggle()),
            AccessibilityName: arrowName,
            Class: Props.Class,
            Style: Props.Style,
        }.Build()
        if let chevron = chevronBuilt as Button {
            chevron.BorderStartWidth = 0.0
            if tokens.RightToLeft {
                chevron.BorderTopRightRadius = 0.0
                chevron.BorderBottomRightRadius = 0.0
            } else {
                chevron.BorderTopLeftRadius = 0.0
                chevron.BorderBottomLeftRadius = 0.0
            }
            chevron.Accessibility = Accessibility{
                Role: AccessibilityRole.Button,
                Name: arrowName,
                HasPopup: true,
                Expanded: isOpen,
            }
            chevron.OnKeyDown = (e KeyEvent) -> handleTriggerKey(e)
        }

        return Row{Key: "split", Gap: 0.0, AlignItems: AlignItems.Center, primaryBuilt, chevronBuilt}
    }

    private func buildStandardTrigger(effectiveHandle ElementHandle, effectiveDisabled bool, isOpen bool) Blob {
        let built = ActionButton{
            Key: "trigger",
            Handle: effectiveHandle,
            Content: Props.Content,
            Variant: Props.Variant,
            Density: Props.Density,
            Leading: Props.Leading,
            Trailing: Props.Trailing ?? ControlGlyphs.Icon(ControlGlyphs.ChevronDown, 16.0),
            Loading: Props.Loading,
            Disabled: Props.Disabled,
            OnClick: effectiveDisabled ? Callback.Empty : Callback(() -> toggle()),
            AccessibilityName: Props.AccessibilityName,
            Class: Props.Class,
            Style: Props.Style,
        }.Build()
        if let button = built as Button {
            button.Accessibility = Accessibility{
                Role: AccessibilityRole.Button,
                Name: Props.AccessibilityName ?? Props.Content ?? "Menu",
                Busy: Props.Loading,
                HasPopup: true,
                Expanded: isOpen,
            }
            button.OnKeyDown = (e KeyEvent) -> handleTriggerKey(e)
        }
        return built
    }

    private func isCurrentlyOpen() bool {
        let isControlled = Props.Open != nil || !Props.OnOpenChange.IsEmpty
        return isControlled ? Props.Open == true : localOpen
    }

    private func setOpen(next bool) {
        if next && (Props.Disabled || Props.Loading) {
            return
        }
        if !next {
            initialFocusId = nil
        }
        let isControlled = Props.Open != nil || !Props.OnOpenChange.IsEmpty
        if isControlled {
            Props.OnOpenChange.Invoke(next)
        } else if localOpen != next {
            localOpen = next
            Rebuild()
        }
    }

    private func openMenu(focusLast bool) {
        if Props.Disabled || Props.Loading {
            return
        }
        var targetId string?
        if let items = Props.Items {
            for index in 0 ... items.Count {
                let item = items[index]
                if !item.Separator && !item.Disabled {
                    targetId = item.Id
                    if !focusLast {
                        break
                    }
                }
            }
        }
        initialFocusId = targetId
        setOpen(true)
    }

    private func toggle() {
        if isCurrentlyOpen() {
            setOpen(false)
        } else {
            openMenu(false)
        }
    }

    private func handleTriggerKey(e KeyEvent) bool {
        if Props.Disabled || Props.Loading {
            return false
        }
        if e.Key == Key.Down || e.Key == Key.Up {
            e.PreventDefault()
            e.StopPropagation()
            if !e.Repeat {
                openMenu(e.Key == Key.Up)
            }
            return true
        }
        return false
    }
}
