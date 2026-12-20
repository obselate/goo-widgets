package Goo.Widgets.Tests

import Goo
import Goo.Embedding
import Goo.Widgets
import MenuItem = Goo.Widgets.MenuItem
import System
import System.Collections.Generic
import Xunit

@Collection("GooWindow")
public open class Wave4WidgetTests {
    @Fact
    public func ListRowAppBarDisclosureSplitPaneAndWindowChromeWork() {
        var rowClicked = false
        var expanded = false
        var splitValue = 0.4
        var minimized = false
        var maximized = false
        var closed = false

        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                Width: Length.Percent(100.0),
                Height: Length.Percent(100.0),
                WindowChrome{
                    Title: "Editor",
                    OnMinimize: () -> {
                        minimized = true
                    },
                    OnMaximize: () -> {
                        maximized = true
                    },
                    OnClose: () -> {
                        closed = true
                    },
                },
                AppBar{Title: "Workspace", Subtitle: "Active branch",},
                ListRow{
                    Title: "Build output",
                    Caption: "2 warnings",
                    Selected: true,
                    OnClick: () -> {
                        rowClicked = true
                    },
                },
                Disclosure{
                    Label: "Advanced options",
                    Expanded: expanded,
                    Content: Text("Hidden details"),
                    OnExpandedChange: (next bool) -> {
                        expanded = next
                    },
                },
                SplitPane{
                    First: Text("Left pane"),
                    Second: Text("Right pane"),
                    Value: splitValue,
                    Step: 0.1,
                    AccessibilityName: "Main divider",
                    OnChange: (next float64) -> {
                        splitValue = next
                    },
                    Style: Style{Height: 160.0, Width: Length.Percent(100.0),},
                },
            }
        )
        using let harness = TestHarness(root)

        Assert.NotNull(harness.FindByText("Workspace"))
        Assert.NotNull(harness.FindByText("Active branch"))

        Assert.True(harness.Activate("Build output"))
        Assert.True(rowClicked)

        Assert.Null(harness.FindByText("Hidden details"))
        Assert.True(harness.Activate("Advanced options"))
        Assert.True(expanded)
        Assert.NotNull(harness.FindByText("Hidden details"))

        let divider = harness.FindByName("Main divider")
        Assert.NotNull(divider)
        Assert.True(harness.Focus("Main divider"))
        harness.PressKey(Key.Right)
        Assert.Equal(0.5, splitValue, 4)

        Assert.True(harness.Activate("Minimize"))
        Assert.True(minimized)
        Assert.True(harness.Activate("Maximize"))
        Assert.True(maximized)
        Assert.True(harness.Activate("Close"))
        Assert.True(closed)
    }

    @Fact
    public func PopoverPassThroughPortalTooltipAndHoverCardComposeUnderScrimmedTheme() {
        var popOpen = true
        var bgClicks = 0
        var dismissCount = 0
        let anchor = ElementHandle()
        let scrimmedTheme = Theme{Portal: Style{Scrim: Color.Rgba(0, 0, 0, 120),},}

        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                ActionButton{
                    Content: "Background action",
                    Handle: anchor,
                    OnClick: () -> {
                        bgClicks++
                    },
                },
                Popover{
                    Open: popOpen,
                    Anchor: anchor,
                    DismissOnOutsideClick: false,
                    TakeFocus: false,
                    Content: Text("Floating note"),
                    OnOpenChange: (next bool) -> {
                        popOpen = next
                    },
                    OnDismiss: (_ PopupDismissReason) -> {
                        dismissCount++
                    },
                },
                Tooltip{Text: "Helpful tip", Delay: TimeSpan.Zero, Target: ActionButton{Content: "Tip target"},},
                HoverCard{
                    OpenDelay: TimeSpan.Zero,
                    CloseDelay: TimeSpan.Zero,
                    Target: ActionButton{Content: "Profile chip"},
                    Content: Text("Author bio"),
                },
            }
        )
        using let harness = TestHarness(root, scrimmedTheme)
        harness.Step()

        Assert.NotNull(harness.FindByText("Floating note"))
        Assert.True(harness.Activate("Background action"))
        Assert.Equal(1, bgClicks)

        harness.PressKey(Key.Escape)
        Assert.False(popOpen)
        Assert.Equal(1, dismissCount)

        Assert.True(harness.Focus("Tip target"))
        harness.Step()
        let tip = harness.FindByRole(AccessibilityRole.Tooltip)
        Assert.NotNull(tip)
        Assert.NotNull(harness.FindByText("Helpful tip"))

        harness.PressKey(Key.Escape)
        harness.Step()
        Assert.Null(harness.FindByRole(AccessibilityRole.Tooltip))

        Assert.True(harness.Focus("Profile chip"))
        harness.Step()
        Assert.NotNull(harness.FindByText("Author bio"))
    }

    @Fact
    public func DialogAndDrawerRespectDismissPolicyAndPresets() {
        var dialogOpen = true
        var confirmed = false
        var policy = DialogDismissPolicy.Explicit
        var drawerOpen = true

        let dialogRoot = DelegateCell(
            () -> Dialog{
                Open: dialogOpen,
                Title: "Delete item",
                Preset: DialogPreset.Destructive,
                DismissPolicy: policy,
                ConfirmText: "Delete",
                CancelText: "Keep",
                Content: Text("This cannot be undone."),
                OnOpenChange: (next bool) -> {
                    dialogOpen = next
                },
                OnConfirm: () -> {
                    confirmed = true
                },
            }
        )
        using let dialogHarness = TestHarness(dialogRoot)
        dialogHarness.Step()
        Assert.NotNull(dialogHarness.FindByRole(AccessibilityRole.Dialog))
        Assert.NotNull(dialogHarness.FindByText("This cannot be undone."))

        dialogHarness.PressKey(Key.Escape)
        Assert.True(dialogOpen)

        policy = DialogDismissPolicy.Default
        dialogRoot.TriggerRebuild()
        dialogHarness.Step()
        Assert.True(dialogHarness.Activate("Delete"))
        Assert.True(confirmed)
        Assert.True(dialogOpen)
        dialogHarness.PressKey(Key.Escape)
        Assert.False(dialogOpen)

        let drawerRoot = DelegateCell(
            () -> Drawer{
                Open: drawerOpen,
                Modal: true,
                AccessibilityName: "Inspector drawer",
                Content: Text("Inspector body"),
                OnOpenChange: (next bool) -> {
                    drawerOpen = next
                },
            }
        )
        using let drawerHarness = TestHarness(drawerRoot)
        drawerHarness.Step()
        Assert.NotNull(drawerHarness.FindByText("Inspector body"))
        drawerHarness.PressKey(Key.Escape)
        Assert.False(drawerOpen)
    }

    @Fact
    public func ToastHostCapsVisibleItemsAndHandlesActionAndDismiss() {
        var actionFired = false
        var dismissedId = ""
        let items = []ToastItem{
            ToastItem{
                Id: "t1",
                Title: "Saved file",
                Description: "All changes synced",
                Tone: Tone.Success,
                ActionLabel: "Undo",
                Duration: TimeSpan.Zero,
                OnAction: () -> {
                    actionFired = true
                },
            },
            ToastItem{Id: "t2", Title: "Second notice", Duration: TimeSpan.Zero,},
            ToastItem{Id: "t3", Title: "Third notice", Duration: TimeSpan.Zero,},
        }
        let root = DelegateCell(
            () -> ToastHost{
                Items: items,
                MaxVisible: 2,
                OnDismiss: (id string) -> {
                    dismissedId = id
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.NotNull(harness.FindByText("Saved file"))
        Assert.NotNull(harness.FindByText("Second notice"))
        Assert.Null(harness.FindByText("Third notice"))

        Assert.True(harness.Activate("Undo"))
        Assert.True(actionFired)

        Assert.True(harness.Activate("Dismiss"))
        harness.Step(0.3)
        harness.Step(0.3)
        Assert.Equal("t1", dismissedId)
    }

    @Fact
    public func MenuMenuButtonAndStatusBarInvokeActionsAndValidateIds() {
        var primaryClicks = 0
        var selectedMenuId = ""
        var statusClicks = 0
        var statusMenuId = ""
        let menuItems = []MenuItem{
            MenuItem("copy", "Copy", nil, "Ctrl+C"),
            MenuItem.Divider("sep-1"),
            MenuItem("paste", "Paste", nil, "Ctrl+V"),
        }

        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                MenuButton{
                    Content: "Run",
                    Items: menuItems,
                    OnPrimaryClick: () -> {
                        primaryClicks++
                    },
                    OnSelect: (id string) -> {
                        selectedMenuId = id
                    },
                },
                StatusBar{
                    Start: []StatusBarItem{
                        StatusBarItem{
                            Id: "branch",
                            Text: "main",
                            OnClick: () -> {
                                statusClicks++
                            },
                        },
                    },
                    End: []StatusBarItem{
                        StatusBarItem{
                            Id: "encoding",
                            Text: "UTF-8",
                            MenuItems: []MenuItem{MenuItem("utf8", "UTF-8"), MenuItem("utf16", "UTF-16")},
                            OnMenuSelect: (id string) -> {
                                statusMenuId = id
                            },
                        },
                    },
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.True(harness.Activate("Run"))
        Assert.Equal(1, primaryClicks)

        Assert.True(harness.Activate("More actions"))
        harness.Step()
        Assert.NotNull(harness.FindByRole(AccessibilityRole.Menu))
        Assert.True(harness.Activate("Copy"))
        Assert.Equal("copy", selectedMenuId)

        Assert.True(harness.Activate("main"))
        Assert.Equal(1, statusClicks)

        Assert.True(harness.Activate("UTF-8"))
        harness.Step()
        Assert.True(harness.Activate("UTF-16"))
        Assert.Equal("utf16", statusMenuId)

        let dupRoot = DelegateCell(
            () -> Menu{
                Open: true,
                WindowPoint: Point(10.0, 10.0),
                Items: []MenuItem{MenuItem("dup", "One"), MenuItem("dup", "Two")},
            }
        )
        Assert.Throws[ArgumentException](
            () -> {
                using let _ = TestHarness(dupRoot)
            }
        )
    }

    @Fact
    public func TabBarBreadcrumbNavigationRailAndCommandPaletteNavigateAndFilter() {
        var activeTab = "a"
        var closedTab = ""
        var addedTab = false
        var selectedCrumb = ""
        var selectedNav = "home"
        var paletteOpen = true
        var paletteQuery = ""
        var selectedCommand = ""

        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                TabBar{
                    Items: []NavigationItem{NavigationItem("a", "Alpha"), NavigationItem("b", "Beta"),},
                    SelectedId: activeTab,
                    OnSelect: (id string) -> {
                        activeTab = id
                    },
                    OnClose: (id string) -> {
                        closedTab = id
                    },
                    OnAdd: () -> {
                        addedTab = true
                    },
                },
                Breadcrumb{
                    Items: []BreadcrumbItem{
                        BreadcrumbItem("root", "Workspace"),
                        BreadcrumbItem("src", "src"),
                        BreadcrumbItem("app", "App.gs"),
                    },
                    OnSelect: (id string) -> {
                        selectedCrumb = id
                    },
                },
                NavigationRail{
                    Expanded: true,
                    Items: []NavigationItem{NavigationItem("home", "Home"), NavigationItem("files", "Files"),},
                    SelectedId: selectedNav,
                    OnSelect: (id string) -> {
                        selectedNav = id
                    },
                },
                CommandPalette{
                    Open: paletteOpen,
                    Query: paletteQuery,
                    Items: []CommandItem{
                        CommandItem("build", "Build Project", "Ctrl+Shift+B"),
                        CommandItem("format", "Format Document", "Shift+Alt+F"),
                    },
                    OnQueryChange: (q string) -> {
                        paletteQuery = q
                    },
                    OnSelect: (id string) -> {
                        selectedCommand = id
                    },
                    OnOpenChange: (next bool) -> {
                        paletteOpen = next
                    },
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        // Palette is modal while open, so test filtering and selection first.
        let search = harness.FindByRole(AccessibilityRole.SearchBox)
        Assert.NotNull(search)
        Assert.True(
            AccessibilityHost.PerformAction(
                harness.Window,
                search!!.Id,
                AccessibilityActionRequest(AccessibilityAction.Focus)
            )
        )
        harness.Step()
        harness.TypeText("Format")
        harness.Step()
        Assert.NotNull(harness.FindByName("Format Document"))
        Assert.Null(harness.FindByName("Build Project"))
        Assert.True(harness.Activate("Format Document"))
        Assert.Equal("format", selectedCommand)
        Assert.False(paletteOpen)

        // Now interact with TabBar, Breadcrumb, and NavigationRail.
        Assert.NotNull(harness.FindByRole(AccessibilityRole.TabList))
        Assert.True(harness.Activate("Beta"))
        Assert.Equal("b", activeTab)
        Assert.True(harness.Activate("Close Beta"))
        Assert.Equal("b", closedTab)
        Assert.True(harness.Activate("Add tab"))
        Assert.True(addedTab)

        Assert.True(harness.Activate("Workspace"))
        Assert.Equal("root", selectedCrumb)

        Assert.True(harness.Activate("Files"))
        Assert.Equal("files", selectedNav)
    }

    @Fact
    public func ToastHostAndTooltipStayScrimlessAndFollowCursorWorks() {
        var backgroundClicked = false
        let baseTheme = Theme{
            BackgroundColor: Color.Rgb(24, 24, 28),
            Color: Color.Rgb(240, 240, 244),
            Portal: Style{Scrim: Color.Rgba(0, 0, 0, 140)},
        }
        let root = DelegateCell(
            () -> Theme.Scope(
                baseTheme,
                () -> Column{
                    Gap: 8.0,
                    ActionButton{
                        Content: "Background action",
                        OnClick: () -> {
                            backgroundClicked = true
                        },
                    },
                    Tooltip{
                        Text: "Cursor tooltip",
                        FollowCursor: true,
                        Delay: TimeSpan.Zero,
                        Target: ActionButton{Content: "Cursor target"},
                    },
                    ToastHost{Items: []ToastItem{ToastItem{Id: "t1", Title: "Notice", Duration: TimeSpan.Zero}}},
                }
            )
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.NotNull(harness.FindByText("Notice"))
        Assert.True(harness.Activate("Background action"))
        Assert.True(backgroundClicked)

        Assert.True(harness.Focus("Cursor target"))
        harness.Step()
        Assert.NotNull(harness.FindByText("Cursor tooltip"))
    }
}
