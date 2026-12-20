package Goo.Widgets.Gallery

import Goo
import Goo.Widgets
import System
import System.Collections.Generic
import System.IO

internal data struct GalleryPageEntry {
    internal var Id string
    internal var GroupId string
    internal var Title string
    internal var Summary string
    internal var Widgets[]string
    internal var Build Func[GalleryContext, Blob]
}

internal class GalleryApp : Cell, IDisposable {
    private let fonts[]FontSource
    private let darkMark SvgSource
    private let lightMark SvgSource
    private let pages[]GalleryPageEntry
    private let previewKey Func[Key, KeyModifiers, bool]
    private var attachedWindow Window?

    private var themeId GalleryThemeId = GalleryThemeId.Obsidian
    private var density Density = Density.Standard
    private var rightToLeft bool = false
    private var selectedPageId string = "surfaces"
    private var sidebarQuery string = ""
    private var splitWidth float64 = 264.0
    private var paletteOpen bool = false
    private var toasts List[ToastItem] = List[ToastItem]()
    private var toastSeq int32 = 0

    internal init(fonts[]FontSource) {
        this.fonts = fonts
        let assets = Path.Combine(AppContext.BaseDirectory, "Assets")
        darkMark = SvgSource.Load(Path.Combine(assets, "GooMark.svg"))
        lightMark = SvgSource.Load(Path.Combine(assets, "GooMarkLight.svg"))
        pages = []GalleryPageEntry{
            GalleryPageEntry{
                Id: "surfaces",
                GroupId: "core",
                Title: "Surfaces & Display",
                Summary: "Cards, badges, chips, avatars, keyboard hints, and empty states.",
                Widgets: []string{"Card", "EmptyState", "Kbd", "Avatar", "AvatarGroup", "Chip"},
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, SurfacesPageCell](ctx, "page-surfaces"),
            },
            GalleryPageEntry{
                Id: "feedback",
                GroupId: "core",
                Title: "Feedback & Status",
                Summary: "Badges, banners, progress bars, spinners, skeletons, and live toasts.",
                Widgets: []string{"Badge", "Banner", "ProgressBar", "Spinner", "Skeleton", "ToastHost"},
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, FeedbackPageCell](ctx, "page-feedback"),
            },
            GalleryPageEntry{
                Id: "actions",
                GroupId: "controls",
                Title: "Buttons & Choices",
                Summary: "Action, icon, and toggle buttons, checkboxes, switches, radios, segmented groups, stepper, and rating.",
                Widgets: []string{
                    "ActionButton",
                    "IconButton",
                    "ToggleButton",
                    "Checkbox",
                    "ToggleSwitch",
                    "RadioButton",
                    "RadioGroup",
                    "ToggleGroup",
                    "Stepper",
                    "RatingControl",
                },
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, ActionsChoicesPageCell](ctx, "page-actions"),
            },
            GalleryPageEntry{
                Id: "inputs",
                GroupId: "controls",
                Title: "Text & Scalar Inputs",
                Summary: "FormField chrome, single/multiline text, numeric scrubbing, token chips, search list, and sliders.",
                Widgets: []string{
                    "FormField",
                    "TextField",
                    "TextArea",
                    "NumberInput",
                    "TokenInput",
                    "SearchList",
                    "Slider"
                },
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, TextInputsPageCell](ctx, "page-inputs"),
            },
            GalleryPageEntry{
                Id: "pickers",
                GroupId: "controls",
                Title: "Pickers & Color",
                Summary: "Searchable multi/free-text ComboBox, Calendar, DatePicker, TimePicker, and Goo.Color ColorPicker.",
                Widgets: []string{"ComboBox", "Calendar", "DatePicker", "TimePicker", "ColorPicker"},
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, PickersAndColorPageCell](ctx, "page-pickers"),
            },
            GalleryPageEntry{
                Id: "layout",
                GroupId: "chrome",
                Title: "Chrome & Layout",
                Summary: "AppBar, ListRow, Disclosure, nested SplitPane, inline/modal Drawer, StatusBar, and WindowChrome.",
                Widgets: []string{
                    "AppBar",
                    "ListRow",
                    "Disclosure",
                    "SplitPane",
                    "Drawer",
                    "StatusBar",
                    "WindowChrome"
                },
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, ChromeLayoutPageCell](ctx, "page-layout"),
            },
            GalleryPageEntry{
                Id: "overlays",
                GroupId: "chrome",
                Title: "Overlays & Dialogs",
                Summary: "Pass-through Tooltip, interactive HoverCard, anchored Popover, and modal Dialog presets.",
                Widgets: []string{"Tooltip", "HoverCard", "Popover", "Dialog"},
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, OverlaysDialogsPageCell](
                    ctx,
                    "page-overlays"
                ),
            },
            GalleryPageEntry{
                Id: "navigation",
                GroupId: "chrome",
                Title: "Menus & Navigation",
                Summary: "Cascading checkable Menu, split MenuButton, TabBar, Breadcrumb, NavigationRail, and CommandPalette.",
                Widgets: []string{"Menu", "MenuButton", "TabBar", "Breadcrumb", "NavigationRail", "CommandPalette"},
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, MenusNavPageCell](ctx, "page-navigation"),
            },
            GalleryPageEntry{
                Id: "lists",
                GroupId: "data",
                Title: "Lists, Trees & Virtualization",
                Summary: "Sectioned ListView, drag-and-drop TreeView, wrapped VirtualItems[T], and streaming VirtualRows[T].",
                Widgets: []string{"ListView", "TreeView", "VirtualItems", "VirtualRows"},
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, ListsTreesVirtualPageCell](ctx, "page-lists"),
            },
            GalleryPageEntry{
                Id: "datagrid",
                GroupId: "data",
                Title: "DataGrid (Typed & 100k)",
                Summary: "Generic DataGrid[TRow] with sorting, resizing, pinning, editing, details, and 100,000 lazy rows.",
                Widgets: []string{"DataGrid", "DataGridColumn"},
                Build: (ctx GalleryContext) -> Cell.Mount[GalleryContext, DataGridPageCell](ctx, "page-datagrid"),
            },
        }
        previewKey = (key Key, modifiers KeyModifiers) -> handlePreviewKey(key, modifiers)
    }

    public func Dispose() {
        unbindWindow()
    }

    protected override func Mounted() {
        bindWindow(Host)
    }

    protected override func Unmounting() {
        unbindWindow()
    }

    private func bindWindow(window Window?) {
        if Object.ReferenceEquals(attachedWindow, window) {
            return
        }
        unbindWindow()
        attachedWindow = window
        if let win = window {
            win.Input.PreviewKeyPressed += previewKey
        }
    }

    private func unbindWindow() {
        if let win = attachedWindow {
            win.Input.PreviewKeyPressed -= previewKey
        }
        attachedWindow = nil
    }

    private func handlePreviewKey(key Key, modifiers KeyModifiers) bool {
        if key == Key.K && modifiers.HasPrimary {
            paletteOpen = !paletteOpen
            Rebuild()
            return true
        }
        return false
    }

    private func applyTheme(nextTheme GalleryThemeId, nextRtl bool) {
        themeId = nextTheme
        rightToLeft = nextRtl
        if let win = attachedWindow {
            win.Theme = GalleryThemes.Build(themeId, rightToLeft, fonts)
        }
        Rebuild()
    }

    private func pushToast(title string, description string?, tone Tone) {
        toastSeq++
        let id = "toast-${toastSeq}"
        toasts.Add(ToastItem{Id: id, Title: title, Description: description, Tone: tone, Duration: TimeSpan.FromMilliseconds(4200.0),})
        Rebuild()
    }

    private func dismissToast(id string) {
        for i in 0 ... toasts.Count {
            if toasts[i].Id == id {
                toasts.RemoveAt(i)
                Rebuild()
                return
            }
        }
    }

    private func matchesPage(entry GalleryPageEntry) bool {
        let q = sidebarQuery.Trim()
        if q.Length == 0 {
            return true
        }
        if entry.Title.Contains(q, StringComparison.OrdinalIgnoreCase)
        || entry.Summary.Contains(q, StringComparison.OrdinalIgnoreCase) {
            return true
        }
        for widget in entry.Widgets {
            if widget.Contains(q, StringComparison.OrdinalIgnoreCase) {
                return true
            }
        }
        return false
    }

    private func currentPage() GalleryPageEntry {
        for entry in pages {
            if entry.Id == selectedPageId {
                return entry
            }
        }
        return pages[0]
    }

    private func buildSidebarGroups() IReadOnlyList[NavigationGroup] {
        let groupDefs = [][]string{
            []string{"core", "Display & Feedback"},
            []string{"controls", "Actions & Inputs"},
            []string{"chrome", "Layout & Navigation"},
            []string{"data", "Data & Virtualization"},
        }
        let groups = List[NavigationGroup]()
        for def in groupDefs {
            let groupItems = List[NavigationItem]()
            for entry in pages {
                if entry.GroupId == def[0] && matchesPage(entry) {
                    groupItems.Add(
                        NavigationItem{Id: entry.Id, Label: entry.Title, Badge: entry.Widgets.Length.ToString(),}
                    )
                }
            }
            if groupItems.Count > 0 {
                groups.Add(NavigationGroup(def[0], def[1], groupItems))
            }
        }
        return groups
    }

    private func buildPaletteCommands() IReadOnlyList[CommandItem] {
        let items = List[CommandItem]()
        for entry in pages {
            let widgets = String.Join(", ", entry.Widgets)
            items.Add(CommandItem(entry.Id, entry.Title, nil, widgets, "pages"))
        }
        items.Add(CommandItem("theme:obsidian", "Theme: Obsidian (Dark)", nil, "Apply dark Goo.Theme", "settings"))
        items.Add(CommandItem("theme:daylight", "Theme: Daylight (Light)", nil, "Apply light Goo.Theme", "settings"))
        items.Add(
            CommandItem("theme:contrast", "Theme: High Contrast", nil, "Apply high-contrast Goo.Theme", "settings")
        )
        items.Add(
            CommandItem("theme:fallback", "Theme: Unthemed Fallback (nil)", nil, "Test Window.Theme = nil", "settings")
        )
        items.Add(
            CommandItem("rtl:toggle", "Toggle RTL Direction", nil, "Switch Left-to-Right / Right-to-Left", "settings")
        )
        items.Add(CommandItem("density:compact", "Density: Compact", nil, "Use compact spacing", "settings"))
        items.Add(CommandItem("density:standard", "Density: Standard", nil, "Use standard spacing", "settings"))
        items.Add(
            CommandItem("density:comfortable", "Density: Comfortable", nil, "Use comfortable spacing", "settings")
        )
        items.Add(CommandItem("density:touch", "Density: Touch", nil, "Use touch target sizes", "settings"))
        return items
    }

    private func handleCommand(id string) {
        if id == "theme:obsidian" {
            applyTheme(GalleryThemeId.Obsidian, rightToLeft)
            return
        }
        if id == "theme:daylight" {
            applyTheme(GalleryThemeId.Daylight, rightToLeft)
            return
        }
        if id == "theme:contrast" {
            applyTheme(GalleryThemeId.HighContrast, rightToLeft)
            return
        }
        if id == "theme:fallback" {
            applyTheme(GalleryThemeId.Unthemed, rightToLeft)
            return
        }
        if id == "rtl:toggle" {
            applyTheme(themeId, !rightToLeft)
            return
        }
        if id == "density:compact" {
            density = Density.Compact
            Rebuild()
            return
        }
        if id == "density:standard" {
            density = Density.Standard
            Rebuild()
            return
        }
        if id == "density:comfortable" {
            density = Density.Comfortable
            Rebuild()
            return
        }
        if id == "density:touch" {
            density = Density.Touch
            Rebuild()
            return
        }
        selectedPageId = id
        Rebuild()
    }

    protected override func Build() Blob {
        let isLight = themeId == GalleryThemeId.Daylight || themeId == GalleryThemeId.Unthemed
        let activePage = currentPage()
        let ctx = GalleryContext(
            density,
            themeId,
            rightToLeft,
            (title string, desc string?, tone Tone) -> pushToast(title, desc, tone),
            () -> {
                paletteOpen = true
                Rebuild()
            }
        )

        let selectedThemeKey = switch themeId {
            case GalleryThemeId.Obsidian: "obsidian"
            case GalleryThemeId.Daylight: "daylight"
            case GalleryThemeId.HighContrast: "contrast"
            default: "fallback"
        }
        let selectedDensityKey = switch density {
            case Density.Compact: "compact"
            case Density.Comfortable: "comfortable"
            case Density.Touch: "touch"
            default: "standard"
        }

        let topBar = AppBar{
            Leading: Svg{
                Source: isLight ? lightMark : darkMark,
                Width: 26.0,
                Height: 26.0,
                Accessibility: Accessibility{Hidden: true},
            },
            Title: "Goo Widgets Gallery",
            Subtitle: "All 56 widgets for Goo 0.34.0",
            Trailing: Row{
                Gap: 8.0,
                AlignItems: AlignItems.Center,
                ToggleGroup{
                    Variant: ToggleGroupVariant.Segmented,
                    Density: Density.Compact,
                    AccessibilityName: "Theme",
                    SelectedId: selectedThemeKey,
                    Items: []ToggleOption{
                        ToggleOption("obsidian", "Dark"),
                        ToggleOption("daylight", "Light"),
                        ToggleOption("contrast", "Contrast"),
                        ToggleOption("fallback", "Nil"),
                    },
                    OnSelect: (id string) -> {
                        let next = switch id {
                            case "daylight": GalleryThemeId.Daylight
                            case "contrast": GalleryThemeId.HighContrast
                            case "fallback": GalleryThemeId.Unthemed
                            default: GalleryThemeId.Obsidian
                        }
                        applyTheme(next, rightToLeft)
                    },
                },
                ComboBox{
                    AccessibilityName: "Density",
                    Density: Density.Compact,
                    Items: []SelectionItem{
                        SelectionItem("compact", "Compact"),
                        SelectionItem("standard", "Standard"),
                        SelectionItem("comfortable", "Comfortable"),
                        SelectionItem("touch", "Touch"),
                    },
                    SelectedId: selectedDensityKey,
                    OnSelect: (id string) -> {
                        density = switch id {
                            case "compact": Density.Compact
                            case "comfortable": Density.Comfortable
                            case "touch": Density.Touch
                            default: Density.Standard
                        }
                        Rebuild()
                    },
                    Style: Style{Width: 132.0},
                },
                ToggleButton{
                    Content: "RTL",
                    Value: rightToLeft,
                    Variant: ButtonVariant.Outline,
                    Density: Density.Compact,
                    OnChange: (next bool) -> applyTheme(themeId, next),
                },
                ActionButton{
                    Content: "Commands",
                    Trailing: Kbd(Key.K, KeyModifiers.Ctrl),
                    Variant: ButtonVariant.Outline,
                    Density: Density.Compact,
                    OnClick: () -> {
                        paletteOpen = true
                        Rebuild()
                    },
                },
            },
        }

        let groups = buildSidebarGroups()
        let sidebar = Column{
            Width: Length.Percent(100.0),
            Height: Length.Percent(100.0),
            Padding: 12.0,
            Gap: 10.0,
            MinWidth: 0.0,
            MinHeight: 0.0,
            TextField{
                Placeholder: "Filter pages or widgets...",
                Value: sidebarQuery,
                Clearable: true,
                Density: Density.Compact,
                AccessibilityName: "Filter gallery pages",
                OnChange: (next string) -> {
                    sidebarQuery = next
                    Rebuild()
                },
            },
            Column{
                FlexGrow: 1.0,
                FlexBasis: 0.0,
                MinHeight: 0.0,
                OverflowY: Overflow.Scroll,
                groups.Count > 0
                ? NavigationRail{
                    Expanded: true,
                    Density: density,
                    Groups: groups,
                    SelectedId: activePage.Id,
                    AccessibilityName: "Gallery sections",
                    OnSelect: (id string) -> {
                        selectedPageId = id
                        Rebuild()
                    },
                    Style: Style{Width: Length.Percent(100.0), BorderWidth: 0.0, BackgroundColor: Color.Transparent,},
                }.Build()
                : EmptyState{
                    Title: "No matches",
                    Description: "Try clearing the filter text.",
                    Action: ActionButton{
                        Content: "Clear filter",
                        Variant: ButtonVariant.Outline,
                        OnClick: () -> {
                            sidebarQuery = ""
                            Rebuild()
                        },
                    },
                }.Build(),
            },
        }

        let tagRow = Row{Gap: 6.0, FlexWrap: FlexWrap.Wrap,}
        for widgetName in activePage.Widgets {
            tagRow.Add(Badge{Content: widgetName, Tone: Tone.Info}.Build())
        }

        let stage = Column{
            Width: Length.Percent(100.0),
            Height: Length.Percent(100.0),
            MinWidth: 0.0,
            MinHeight: 0.0,
            OverflowY: Overflow.Scroll,
            Padding: 24.0,
            Gap: 18.0,
            Column{
                Gap: 6.0,
                FlexShrink: 0.0,
                Text{
                    Content: activePage.Title,
                    FontSize: 24.0,
                    FontWeight: 600,
                    Accessibility: Accessibility{Role: AccessibilityRole.Heading, Name: activePage.Title, Level: 1},
                },
                Text{Content: activePage.Summary, FontSize: 14.0, Opacity: 0.8},
                tagRow,
            },
            activePage.Build(ctx),
        }

        let statusBar = StatusBar{
            Start: []StatusBarItem{
                StatusBarItem("page", "Page: ${activePage.Title}"),
                StatusBarItem("theme", "Theme: ${GalleryThemes.Label(themeId)}"),
                StatusBarItem("density", "Density: ${density}"),
                StatusBarItem("dir", rightToLeft ? "Direction: RTL" : "Direction: LTR"),
            },
            End: []StatusBarItem{
                StatusBarItem{
                    Id: "toast-trigger",
                    Text: "Trigger toast",
                    OnClick: () -> pushToast("Gallery ready", "Testing ToastHost from StatusBar.", Tone.Success),
                },
                StatusBarItem{
                    Id: "palette-trigger",
                    Text: "Ctrl+K Commands",
                    OnClick: () -> {
                        paletteOpen = true
                        Rebuild()
                    },
                },
            },
        }

        return Column{
            Width: Length.Percent(100.0),
            Height: Length.Percent(100.0),
            MinWidth: 0.0,
            MinHeight: 0.0,
            topBar,
            Container{
                FlexGrow: 1.0,
                FlexBasis: 0.0,
                MinHeight: 0.0,
                Width: Length.Percent(100.0),
                SplitPane{
                    Unit: SplitUnit.Pixels,
                    Value: splitWidth,
                    MinimumFirst: 210.0,
                    MinimumSecond: 480.0,
                    First: sidebar,
                    Second: stage,
                    AccessibilityName: "Gallery sidebar divider",
                    OnChange: (next float64) -> {
                        splitWidth = next
                        Rebuild()
                    },
                    Style: Style{Width: Length.Percent(100.0), Height: Length.Percent(100.0)},
                },
            },
            statusBar,
            ToastHost{
                Items: toasts.ToArray(),
                Placement: ToastPlacement.BottomRight,
                MaxVisible: 4,
                OnDismiss: (id string) -> dismissToast(id),
            },
            CommandPalette{
                Open: paletteOpen,
                Placeholder: "Jump to a widget page or change theme/density...",
                Groups: []CommandGroup{
                    CommandGroup("pages", "Gallery Pages"),
                    CommandGroup("settings", "Appearance & Density"),
                },
                Items: buildPaletteCommands(),
                OnSelect: (id string) -> handleCommand(id),
                OnOpenChange: (next bool) -> {
                    paletteOpen = next
                    Rebuild()
                },
            },
        }
    }
}
