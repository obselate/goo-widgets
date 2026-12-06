package Goo.Widgets.Navigation

import Goo
import Goo.Widgets
import System
import System.Collections.Generic

/// A named, optionally collapsed section in a navigation rail.
/// Configure callbacks edit only the supplied fresh element. Create callbacks return a fresh element or the supplied default.
/// Changing a widget-owned scalar throws. Set its input value instead.
public data struct NavigationGroup {
    /// Stable, nonempty identity. Keep it unique within the collection.
    var Id string
    /// Required visible group heading.
    var Label string
    /// Navigation entries in this group. Nil supplies an empty group.
    var Items[]?NavigationItem
}

/// A controlled vertical navigation rail that can show compact or expanded items.
public data struct NavigationRailInput {
    /// Ordered navigation entries with unique, nonempty IDs. Nil resolves to an empty list.
    var Items[]?NavigationItem
    /// ID of the selected entry.
    var SelectedId string?
    /// Whether labels and the expanded width are used.
    var Expanded bool
    /// Called with an enabled item's ID when it is activated.
    var OnSelect Action[string]?
    /// Grouped navigation entries in display order. Nil supplies no groups.
    var Groups[]?NavigationGroup
    /// IDs of expanded groups. Nil expands every group. An empty array collapses all groups.
    var ExpandedGroupIds[]?string
    /// Receives the group ID and requested new expanded state. Nil ignores the request.
    var OnGroupExpandedChange Action[string, bool]?
    /// Displayed counts indexed by navigation item ID. Nil displays no counts.
    var Counts Dictionary[string, int32]?
    /// Navigation entries fixed at the bottom of the rail. Nil supplies no bottom entries.
    var BottomItems[]?NavigationItem
    /// Shows a marker beside the selected entry. Nil enables it except with the native theme appearance.
    var ActiveMarker bool?
    /// Accessible tab-list name. Nil resolves to "Navigation".
    var AccessibilityName string?
    /// Width while collapsed. Nil resolves to 64.
    var CollapsedWidth float64?
    /// Width while expanded. Nil resolves to 220.
    var ExpandedWidth float64?
    /// Height. Nil resolves to 100%.
    var Height Length?
    /// Item height. Nil uses the nearest theme control height.
    var ItemHeight float64?
    /// Gap between items. Nil uses the nearest theme gap and preserves explicit zero.
    var Gap float64?
    /// Horizontal item padding. Nil uses the nearest theme padding and preserves explicit zero.
    var ItemPaddingHorizontal float64?
    /// Item content gap. Nil uses the nearest theme gap and preserves explicit zero.
    var ItemGap float64?
    /// Item corner radius. Nil uses the nearest theme radius and preserves explicit zero.
    var ItemBorderRadius float64?
    /// Rail background. Nil uses the nearest theme.
    var BackgroundColor Color?
    /// Normal item background. Nil resolves to transparent.
    var ItemBackgroundColor Color?
    /// Selected item background. Nil uses the nearest theme.
    var SelectedBackgroundColor Color?
    /// Hover item background. Nil uses the nearest theme.
    var HoverBackgroundColor Color?
    /// Normal text color. Nil uses the nearest theme.
    var TextColor Color?
    /// Selected text color. Nil uses the nearest theme.
    var SelectedTextColor Color?
    /// Label font size. Nil uses the nearest theme font size.
    var FontSize float64?
    /// Label font weight. Nil uses the nearest theme label font weight.
    var FontWeight int32?
    /// Optional label font family.
    var FontFamily string?
    /// Rail opacity. Nil resolves to 1 and preserves explicit zero.
    var Opacity float64?
    /// Rail transform. Nil resolves to identity.
    var Transform PanelTransform?
    /// Configures the fresh item before required behavior is applied.
    /// Replace its children for custom content. Edit only the supplied element.
    /// Widget-owned fields: Accessibility.Name, Accessibility.Role, Accessibility.Selected, Disabled, Focusable, Handle, Key, KeyBindings (required entries), OnBlur, OnClick, OnFocus, OnKeyDown, TabStop.
    var ConfigureItem Action[NavigationRailInput, NavigationItem, Button]?
    /// Creates the rail root from resolved values and item buttons.
    /// Hosts must not change state in this callback.
    /// Return a fresh element or the supplied default.
    var CreateRoot Func[NavigationRailInput, []Button, Container]?

    internal func Resolve(theme WidgetTheme) NavigationRailInput -> this with{
        Items = Items ?? []NavigationItem{},
        Groups = Groups ?? []NavigationGroup{},
        BottomItems = BottomItems ?? []NavigationItem{},
        AccessibilityName = AccessibilityName ?? theme.Text("Navigation"),
        CollapsedWidth = CollapsedWidth ?? 64.0,
        ExpandedWidth = ExpandedWidth ?? 220.0,
        Height = Height ?? Percent(100.0),
        ItemHeight = ItemHeight ?? theme.ControlHeight,
        Gap = Gap ?? theme.ControlGap,
        ItemPaddingHorizontal = ItemPaddingHorizontal ?? theme.ControlPadding,
        ItemGap = ItemGap ?? theme.ControlGap,
        ItemBorderRadius = ItemBorderRadius ?? theme.ControlRadius!!,
        BackgroundColor = BackgroundColor ?? theme.ChromeColor,
        FontFamily = FontFamily ?? theme.FontFamily,
        ItemBackgroundColor = ItemBackgroundColor ?? Color.Transparent,
        SelectedBackgroundColor = SelectedBackgroundColor ?? theme.SelectedFill(theme.ActiveColor),
        HoverBackgroundColor = HoverBackgroundColor ?? theme.HoverColor,
        TextColor = TextColor ?? theme.ChromeTextColor,
        SelectedTextColor = SelectedTextColor ?? theme.SelectedText(theme.TextColor, SelectedBackgroundColor),
        FontSize = FontSize ?? theme.FontSize,
        FontWeight = FontWeight ?? theme.LabelFontWeight,
        Opacity = Opacity ?? 1.0,
        Transform = Transform ?? PanelTransform{},
        ConfigureItem = nil,
        CreateRoot = nil,
    }
}

/// A mounted vertical navigation rail with one tab stop and caller-owned selection.
public open class NavigationRail : Cell[NavigationRailInput] {
    private let handles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private var input NavigationRailInput
    private var items[]NavigationItem = []NavigationItem{}
    private var focusedId string?
    private var hasFocus bool

    protected override func Build(value NavigationRailInput) Blob {
        let theme = WidgetTheme.Read()
        input = value.Resolve(theme)
        let resolved = input
        let configureItem = value.ConfigureItem
        let createRoot = value.CreateRoot
        items = input.Items!!
        if input.Groups!!.Length > 0 || input.BottomItems!!.Length > 0 {
            let visible = List[NavigationItem](items)
            let groupIds = HashSet[string](StringComparer.Ordinal)
            for group in input.Groups!! {
                if String.IsNullOrEmpty(group.Id) || !groupIds.Add(group.Id) {
                    throw ArgumentException("Rail group IDs must be nonempty and unique")
                }
                if input.ExpandedGroupIds == nil || Array.IndexOf(input.ExpandedGroupIds!!, group.Id) >= 0 {
                    visible.AddRange(group.Items ?? []NavigationItem{})
                }
            }
            visible.AddRange(input.BottomItems!!)
            items = visible.ToArray()
        }
        let ids = HashSet[string](StringComparer.Ordinal)
        var first string?
        for item in items {
            if String.IsNullOrEmpty(item.Id) || !ids.Add(item.Id!!) {
                throw ArgumentException("Rail IDs must be nonempty and unique")
            }
            if !handles.ContainsKey(item.Id!!) {
                handles.Add(item.Id!!, ElementHandle())
            }
            if first == nil && !item.Disabled {
                first = item.Id
            }
        }
        let removed = List[string]()
        for entry in handles {
            if !ids.Contains(entry.Key) {
                removed.Add(entry.Key)
            }
        }
        for id in removed {
            handles.Remove(id)
        }
        let tabStop = hasFocus && Enabled(focusedId) ? focusedId: Enabled(input.SelectedId) ? input.SelectedId: first

        let buttons = [items.Length]Button
        for index in 0 ... items.Length {
            let source = items[index]
            let id = source.Id ?? ""
            let label = source.Label ?? id
            var item = source with{Id = id, Label = label, AccessibilityName = source.AccessibilityName ?? label,}
            var button Button
            {
                let selected = id == resolved.SelectedId
                button = Button{
                    Width: Percent(100.0),
                    Height: resolved.ItemHeight!!,
                    Padding: Edges{Right: resolved.ItemPaddingHorizontal!!, Left: resolved.ItemPaddingHorizontal!!},
                    Gap: resolved.ItemGap!!,
                    BorderRadius: resolved.ItemBorderRadius!!,
                    BorderWidth: theme.HighContrast ? theme.BorderWidth: 0,
                    BorderColor: Color.Transparent,
                    BackgroundColor: if selected {
                        resolved.SelectedBackgroundColor!!
                    } else {
                        resolved.ItemBackgroundColor!!
                    },
                    Color: if selected {
                        resolved.SelectedTextColor!!
                    } else {
                        resolved.TextColor!!
                    },
                    HoverStyle: value.HoverBackgroundColor == nil ? nil: Style{BackgroundColor: value.HoverBackgroundColor!!},
                    TransitionMs: theme.TransitionMs,
                    TransitionEasing: Easing.EaseOut,
                    TransitionProperties: theme.InteractionTransitions,
                    Cursor: if item.Disabled {
                        Cursor.Default
                    } else {
                        Cursor.Pointer
                    },
                    FlexDirection: FlexDirection.Row,
                    AlignItems: AlignItems.Center,
                    JustifyContent: if resolved.Expanded {
                        JustifyContent.FlexStart
                    } else {
                        JustifyContent.Center
                    },
                }
                if let content = item.Content {
                    if content is Shape icon && (selected || item.Disabled) {
                        let tinted = Shape{...icon, BasedOn: icon,
                            Fill: VectorPaint(item.Disabled ? theme.DisabledTextColor: resolved.SelectedTextColor!!)}
                        button.Children.Add(tinted)
                    } else {
                        button.Children.Add(content)
                    }
                }
                if resolved.Expanded || item.Content == nil {
                    let text = Text{
                        Content: label,
                        FontSize: resolved.FontSize!!,
                        FontWeight: resolved.FontWeight!!,
                        TextWrap: TextWrap.NoWrap,
                        TextTrimming: TextTrimming.Ellipsis,
                    }
                    if let fontFamily = resolved.FontFamily {
                        text.FontFamily = fontFamily
                    }
                    button.Children.Add(text)
                }
            }
            if input.Counts != nil && input.Counts!!.TryGetValue(id, out var count) {
                item = item with{AccessibilityName = item.AccessibilityName!!+ ", " + count.ToString()}
                let badge = Text{
                    Content: count.ToString(),
                    FontSize: theme.CaptionFontSize,
                    MarginStart: resolved.Expanded ? theme.ControlGap: 0,
                    BackgroundColor: resolved.Expanded ? Color.Transparent: theme.PanelColor,
                    Color: item.Disabled ? theme.DisabledTextColor: !resolved.Expanded ? theme.TextColor:
                    id == resolved.SelectedId ? resolved.SelectedTextColor!!: resolved.TextColor!!,
                    BorderRadius: theme.RadiusSm!!,
                }
                if !resolved.Expanded {
                    badge.Position = PositionType.Absolute
                    badge.Top = 2
                    badge.End = 2
                }
                button.Children.Add(badge)
            }
            if id == input.SelectedId && (input.ActiveMarker ?? (!theme.NativeLook || theme.Controls == ControlStyle.Fluent)) {
                button.Children.Add(theme.Controls == ControlStyle.Fluent ? theme.SelectionBar():
                    Container{
                        Position: PositionType.Absolute,
                        Start: 0,
                        Top: 6,
                        Bottom: 6,
                        Width: 3,
                        BackgroundColor: resolved.SelectedTextColor!!,
                        HitTestSelf: false,
                    }
                )
            }
            if let configure = configureItem {
                let originalAccessibilityName = (button.Accessibility?.Name ?? "")
                let originalAccessibilityRole = (button.Accessibility?.Role ?? AccessibilityRole(0))
                let originalAccessibilitySelected = button.Accessibility?.Selected
                let originalDisabled = button.Disabled
                let originalFocusable = button.Focusable
                let originalHandle = button.Handle
                let originalKey = button.Key
                let originalOnBlur = button.OnBlur
                let originalOnClick = button.OnClick
                let originalOnFocus = button.OnFocus
                let originalOnKeyDown = button.OnKeyDown
                let originalTabStop = button.TabStop
                configure.Invoke(resolved, item, button)
                if (button.Accessibility?.Name ?? "") != originalAccessibilityName {
                    throw InvalidOperationException("NavigationRail owns Accessibility.Name; set NavigationRailInput.AccessibilityName instead of changing it in ConfigureItem")
                }
                if (button.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                    throw InvalidOperationException("NavigationRail owns Accessibility.Role; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.Accessibility?.Selected != originalAccessibilitySelected {
                    throw InvalidOperationException("NavigationRail owns Accessibility.Selected; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.Disabled != originalDisabled {
                    throw InvalidOperationException("NavigationRail owns Disabled; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.Focusable != originalFocusable {
                    throw InvalidOperationException("NavigationRail owns Focusable; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.Handle != originalHandle {
                    throw InvalidOperationException("NavigationRail owns Handle; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.Key != originalKey {
                    throw InvalidOperationException("NavigationRail owns Key; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.OnBlur != originalOnBlur {
                    throw InvalidOperationException("NavigationRail owns OnBlur; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.OnClick != originalOnClick {
                    throw InvalidOperationException("NavigationRail owns OnClick; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.OnFocus != originalOnFocus {
                    throw InvalidOperationException("NavigationRail owns OnFocus; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.OnKeyDown != originalOnKeyDown {
                    throw InvalidOperationException("NavigationRail owns OnKeyDown; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
                if button.TabStop != originalTabStop {
                    throw InvalidOperationException("NavigationRail owns TabStop; configure NavigationRailInput instead of changing it in ConfigureItem")
                }
            }
            button.Key = id
            button.Handle = handles[id]
            button.Disabled = item.Disabled
            if id == input.SelectedId && value.SelectedBackgroundColor != nil {
                button.HoverStyle = Style{BackgroundColor: resolved.SelectedBackgroundColor!!, BasedOn: button.HoverStyle}
                button.ActiveStyle = Style{BackgroundColor: resolved.SelectedBackgroundColor!!, BasedOn: button.ActiveStyle}
            }
            theme.ApplyInteraction(button, InteractionFamily.Row, id == input.SelectedId)
            button.Focusable = !item.Disabled
            button.TabStop = id == tabStop
            button.OnClick = () -> Select(id)
            WidgetKeyBindings.BindActivation(button)
            button.OnFocus = (e FocusEvent) -> {
                focusedId = id
                hasFocus = true
                Rebuild()
            }
            button.OnBlur = (e FocusEvent) -> {
                hasFocus = false
                Rebuild()
            }
            button.OnKeyDown = (e KeyEvent) -> KeyDown(id, e)
            let buttonAccessibility = if let configured = button.Accessibility { Accessibility{...configured} } else { Accessibility{} }
            buttonAccessibility.Role = AccessibilityRole.Tab
            buttonAccessibility.Name = item.AccessibilityName!!
            buttonAccessibility.Selected = id == input.SelectedId
            button.Accessibility = buttonAccessibility
            buttons[index] = button
        }

        if let createRoot = createRoot {
            return createRoot(resolved, buttons)
        }
        let root = Container{
            LineHeight: theme.LineHeight,
            Width: if resolved.Expanded {
                resolved.ExpandedWidth!!
            } else {
                resolved.CollapsedWidth!!
            },
            Height: resolved.Height!!,
            Gap: resolved.Gap!!,
            BackgroundColor: resolved.BackgroundColor!!,
            Opacity: resolved.Opacity!!,
            Transform: resolved.Transform!!,
            FlexDirection: FlexDirection.Column,
            Accessibility: Accessibility{
                Role: AccessibilityRole.TabList,
                Name: resolved.AccessibilityName!!,
                Orientation: AccessibilityOrientation.Vertical,
            },
        }
        if input.Groups!!.Length == 0 && input.BottomItems!!.Length == 0 {
            for button in buttons {
                root.Children.Add(button)
            }
            return root
        }
        let byId = Dictionary[string, Button](StringComparer.Ordinal)
        for index in 0 ... items.Length {
            byId.Add(items[index].Id!!, buttons[index])
        }
        for item in input.Items!! {
            root.Children.Add(byId[item.Id!!])
        }
        for group in input.Groups!! {
            let collapsed = input.ExpandedGroupIds != nil && Array.IndexOf(input.ExpandedGroupIds!!, group.Id) < 0
            let heading = Button{
                Key: "group-" + group.Id,
                MinHeight: resolved.ItemHeight!!,
                Padding: theme.ControlPadding,
                Color: theme.ChromeTextColor,
                Focusable: input.OnGroupExpandedChange != nil,
                OnClick: () -> InvokeInputCallback(input.OnGroupExpandedChange, group.Id, collapsed),
                Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: group.Label, Expanded: !collapsed},
                TransitionMs: theme.TransitionMs,
                TransitionEasing: Easing.EaseOut,
                TransitionProperties: theme.InteractionTransitions,
                Text{Content: resolved.Expanded ? group.Label: collapsed ? "›": "⌄", FontSize: theme.CaptionFontSize},
            }
            theme.ApplyInteraction(heading, InteractionFamily.Row, interactive: input.OnGroupExpandedChange != nil)
            WidgetKeyBindings.BindActivation(heading)
            root.Children.Add(heading)
            if !collapsed {
                for item in group.Items ?? []NavigationItem{} {
                    root.Children.Add(byId[item.Id!!])
                }
            }
        }
        if (input.BottomItems ?? []NavigationItem{}).Length > 0 {
            root.Children.Add(Container{FlexGrow: 1, MinHeight: theme.Spacing})
            for item in input.BottomItems!! {
                root.Children.Add(byId[item.Id!!])
            }
        }
        return root
    }

    private func Enabled(id string?) bool {
        for item in items {
            if item.Id == id {
                return !item.Disabled
            }
        }
        return false
    }

    private func Select(id string) {
        if Enabled(id) {
            InvokeInputCallback(input.OnSelect, id)
        }
    }

    private func KeyDown(id string, e KeyEvent) {
        if !Enabled(id) {
            return
        }
        var index = -1
        for i in 0 ... items.Length {
            if items[i].Id == id {
                index = i
                break
            }
        }
        let next = RovingFocus.Next[NavigationItem](
            items,
            index,
            e.Key,
            AccessibilityOrientation.Vertical,
            true,
            (item NavigationItem) -> item.Disabled
        )
        if next < 0 {
            return
        }
        e.PreventDefault()
        e.StopPropagation()
        let handle = handles[items[next].Id!!]
        handle.Focus()
        handle.ScrollIntoView()
    }
}
