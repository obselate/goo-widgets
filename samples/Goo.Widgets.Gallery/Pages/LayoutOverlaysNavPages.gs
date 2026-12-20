package Goo.Widgets.Gallery

import Goo
import Goo.Widgets
import MenuItem = Goo.Widgets.MenuItem
import System
import System.Collections.Generic

internal class ChromeLayoutPageCell : Cell[GalleryContext] {
    private var selectedRowId string = "build-linux"
    private var disclosureBuildOpen bool = true
    private var disclosureCacheOpen bool = false
    private var outerSplit float64 = 0.36
    private var innerSplit float64 = 0.52
    private var inlineDrawerOpen bool = true
    private var modalDrawerOpen bool = false
    private var statusBusy bool = true
    private var encoding string = "UTF-8"
    private var previewMaximized bool = false

    public init() { }

    protected override func Build() Blob {
        let density = Props.Density

        let appBarPreview = Card{
            Variant: CardVariant.Frame,
            Content: AppBar{
                Title: "Release Console",
                Subtitle: "v0.33.0 production pipeline",
                Trailing: ActionButton{
                    Content: "Deploy",
                    Variant: ButtonVariant.Primary,
                    Density: density,
                    OnClick: () -> Props.PushToast(
                        "Deploy triggered",
                        "Queued release build for v0.33.0.",
                        Tone.Success
                    ),
                },
            },
        }

        let listRows = Column{
            Gap: 4.0,
            Width: Length.Percent(100.0),
            ListRow{
                Title: "Linux x64 build",
                Caption: "Artifact verified 2m ago",
                Selected: selectedRowId == "build-linux",
                Density: density,
                ShowActionsOnHover: true,
                Trailing: Badge("Ready", Tone.Success),
                Actions: ActionButton{
                    Content: "Inspect",
                    Variant: ButtonVariant.Ghost,
                    Density: Density.Compact,
                    OnClick: () -> Props.PushToast("Inspect build", "Opened Linux x64 artifact summary.", Tone.Info),
                },
                OnClick: () -> {
                    selectedRowId = "build-linux"
                    Props.PushToast("Row selected", "Linux x64 build", Tone.Neutral)
                    Rebuild()
                },
            },
            ListRow{
                Title: "Windows x64 build",
                Caption: "Signing queue pending",
                Selected: selectedRowId == "build-win",
                Density: density,
                ShowActionsOnHover: true,
                Trailing: Badge("Queued", Tone.Warning),
                Actions: ActionButton{
                    Content: "Inspect",
                    Variant: ButtonVariant.Ghost,
                    Density: Density.Compact,
                    OnClick: () -> Props.PushToast("Inspect build", "Opened Windows x64 queue logs.", Tone.Info),
                },
                OnClick: () -> {
                    selectedRowId = "build-win"
                    Props.PushToast("Row selected", "Windows x64 build", Tone.Neutral)
                    Rebuild()
                },
            },
            ListRow{
                Title: "Android arm64 APK",
                Caption: "Shader bundle check failed",
                Selected: selectedRowId == "build-arm",
                Density: density,
                ShowActionsOnHover: true,
                Trailing: Badge("Failed", Tone.Danger),
                Actions: ActionButton{
                    Content: "Retry",
                    Variant: ButtonVariant.Ghost,
                    Density: Density.Compact,
                    OnClick: () -> Props.PushToast("Retry queued", "Rebuilding Android arm64 APK.", Tone.Warning),
                },
                OnClick: () -> {
                    selectedRowId = "build-arm"
                    Props.PushToast("Row selected", "Android arm64 APK", Tone.Danger)
                    Rebuild()
                },
            },
        }

        let disclosures = Column{
            Gap: 8.0,
            Width: Length.Percent(100.0),
            Disclosure{
                Label: "Compiler Flags",
                Expanded: disclosureBuildOpen,
                Density: density,
                OnExpandedChange: (next bool) -> {
                    disclosureBuildOpen = next
                    Rebuild()
                },
                Content: Column{
                    Gap: 4.0,
                    Padding: 8.0,
                    Text("Configuration: Release | Target: net10.0"),
                    Text{Content: "Deterministic builds and symbol packages enabled.", Opacity: 0.8},
                },
            },
            Disclosure{
                Label: "Artifact Retention",
                Expanded: disclosureCacheOpen,
                Density: density,
                OnExpandedChange: (next bool) -> {
                    disclosureCacheOpen = next
                    Rebuild()
                },
                Content: Column{
                    Gap: 4.0,
                    Padding: 8.0,
                    Text("Retain release bundles for 30 days and nightly builds for 7 days."),
                },
            },
        }

        let outerPct = int32(Math.Round(outerSplit * 100.0))
        let innerPct = int32(Math.Round(innerSplit * 100.0))
        let nestedSplit = Column{
            Gap: 8.0,
            Width: Length.Percent(100.0),
            Row{
                Gap: 12.0,
                AlignItems: AlignItems.Center,
                FlexWrap: FlexWrap.Wrap,
                Badge("Outer: ${outerPct}%", Tone.Info),
                Badge("Inner: ${innerPct}%", Tone.Neutral),
            },
            SplitPane{
                Unit: SplitUnit.Ratio,
                Value: outerSplit,
                Orientation: AccessibilityOrientation.Horizontal,
                MinimumFirst: 110.0,
                MinimumSecond: 180.0,
                AccessibilityName: "Outer horizontal split",
                OnChange: (next float64) -> {
                    outerSplit = next
                    Rebuild()
                },
                First: Column{
                    Width: Length.Percent(100.0),
                    Height: Length.Percent(100.0),
                    Padding: 10.0,
                    Gap: 4.0,
                    Class: "well",
                    MinWidth: 0.0,
                    MinHeight: 0.0,
                    Text{Content: "Explorer", FontWeight: 600},
                    Text{Content: "${outerPct}% width", Opacity: 0.75},
                },
                Second: SplitPane{
                    Unit: SplitUnit.Ratio,
                    Value: innerSplit,
                    Orientation: AccessibilityOrientation.Vertical,
                    MinimumFirst: 56.0,
                    MinimumSecond: 56.0,
                    AccessibilityName: "Inner vertical split",
                    OnChange: (next float64) -> {
                        innerSplit = next
                        Rebuild()
                    },
                    First: Column{
                        Width: Length.Percent(100.0),
                        Height: Length.Percent(100.0),
                        Padding: 10.0,
                        Gap: 4.0,
                        Class: "panel",
                        MinWidth: 0.0,
                        MinHeight: 0.0,
                        Text{Content: "Editor", FontWeight: 600},
                        Text{Content: "${innerPct}% height", Opacity: 0.75},
                    },
                    Second: Column{
                        Width: Length.Percent(100.0),
                        Height: Length.Percent(100.0),
                        Padding: 10.0,
                        Gap: 4.0,
                        Class: "well",
                        MinWidth: 0.0,
                        MinHeight: 0.0,
                        Text{Content: "Output", FontWeight: 600},
                        Text{Content: "${100 - innerPct}% height", Opacity: 0.75},
                    },
                    Style: Style{Width: Length.Percent(100.0), Height: Length.Percent(100.0)},
                },
                Style: Style{Width: Length.Percent(100.0), Height: 200.0},
            },
        }

        let drawerSection = Column{
            Gap: 10.0,
            Width: Length.Percent(100.0),
            Row{
                Gap: 8.0,
                FlexWrap: FlexWrap.Wrap,
                ToggleButton{
                    Value: inlineDrawerOpen,
                    Content: inlineDrawerOpen ? "Hide Inline Drawer" : "Show Inline Drawer",
                    Variant: ButtonVariant.Outline,
                    Density: density,
                    OnChange: (next bool) -> {
                        inlineDrawerOpen = next
                        Rebuild()
                    },
                },
                ActionButton{
                    Content: "Open Modal Drawer",
                    Variant: ButtonVariant.Primary,
                    Density: density,
                    OnClick: () -> {
                        modalDrawerOpen = true
                        Rebuild()
                    },
                },
            },
            Container{
                Position: PositionType.Relative,
                Width: Length.Percent(100.0),
                Height: 160.0,
                OverflowX: Overflow.Hidden,
                OverflowY: Overflow.Hidden,
                Class: "frame",
                Column{
                    Width: Length.Percent(100.0),
                    Height: Length.Percent(100.0),
                    Padding: 16.0,
                    JustifyContent: JustifyContent.Center,
                    AlignItems: AlignItems.End,
                    Text{Content: "Workspace canvas", FontWeight: 600},
                    Text{Content: "Inline drawer slides over the leading edge.", Opacity: 0.75},
                },
                Drawer{
                    Open: inlineDrawerOpen,
                    Modal: false,
                    FromEnd: false,
                    AccessibilityName: "Inline inspector drawer",
                    Style: Style{Width: 220.0, Padding: 12.0},
                    Content: Column{
                        Gap: 8.0,
                        Text{Content: "Inline Inspector", FontWeight: 600},
                        Text{Content: "Non-modal side panel inside a relative frame.", Opacity: 0.8},
                        ActionButton{
                            Content: "Dismiss",
                            Variant: ButtonVariant.Outline,
                            Density: Density.Compact,
                            OnClick: () -> {
                                inlineDrawerOpen = false
                                Rebuild()
                            },
                        },
                    },
                },
            },
            Drawer{
                Open: modalDrawerOpen,
                Modal: true,
                FromEnd: true,
                AccessibilityName: "Deployment settings drawer",
                OnOpenChange: (next bool) -> {
                    modalDrawerOpen = next
                    Rebuild()
                },
                Style: Style{Width: 320.0, Padding: 20.0},
                Content: Column{
                    Gap: 12.0,
                    Width: Length.Percent(100.0),
                    Text{Content: "Deployment Settings", FontSize: 18.0, FontWeight: 600},
                    Text{Content: "Modal end-edge drawer with scrim and focus trap.", Opacity: 0.8},
                    Row{
                        Gap: 8.0,
                        ActionButton{
                            Content: "Save",
                            Variant: ButtonVariant.Primary,
                            Density: density,
                            OnClick: () -> {
                                modalDrawerOpen = false
                                Props.PushToast("Settings saved", "Updated deployment profile.", Tone.Success)
                                Rebuild()
                            },
                        },
                        ActionButton{
                            Content: "Close",
                            Variant: ButtonVariant.Outline,
                            Density: density,
                            OnClick: () -> {
                                modalDrawerOpen = false
                                Rebuild()
                            },
                        },
                    },
                },
            },
        }

        let statusBarPreview = Card{
            Variant: CardVariant.Frame,
            Content: StatusBar{
                Start: []StatusBarItem{
                    StatusBarItem{
                        Id: "branch",
                        Text: "Branch: main",
                        Tooltip: "Click to inspect git branch",
                        OnClick: () -> Props.PushToast("Git branch", "Checked out main (clean).", Tone.Info),
                    },
                    StatusBarItem{
                        Id: "indexer",
                        Text: statusBusy ? "Indexing symbols" : "Index ready",
                        Busy: statusBusy,
                        OnClick: () -> {
                            statusBusy = !statusBusy
                            Rebuild()
                        },
                    },
                },
                End: []StatusBarItem{
                    StatusBarItem{
                        Id: "encoding",
                        Text: encoding,
                        Tooltip: "Switch file encoding",
                        MenuItems: []MenuItem{
                            MenuItem{Id: "UTF-8", Label: "UTF-8", Checked: encoding == "UTF-8"},
                            MenuItem{Id: "UTF-16 LE", Label: "UTF-16 LE", Checked: encoding == "UTF-16 LE"},
                            MenuItem{Id: "ASCII", Label: "ASCII", Checked: encoding == "ASCII"},
                        },
                        OnMenuSelect: (id string) -> {
                            encoding = id
                            Props.PushToast("Encoding changed", "Active encoding: ${id}", Tone.Info)
                            Rebuild()
                        },
                    },
                },
            },
        }

        let windowChromePreview = Card{
            Variant: CardVariant.Frame,
            Content: Column{
                Width: Length.Percent(100.0),
                WindowChrome{
                    Title: "Document.gs",
                    IsMaximized: previewMaximized,
                    ShowMinimize: true,
                    ShowMaximize: true,
                    ShowClose: true,
                    OnMinimize: () -> Props.PushToast("WindowChrome", "Minimize clicked on Document.gs.", Tone.Neutral),
                    OnMaximize: () -> {
                        previewMaximized = true
                        Props.PushToast("WindowChrome", "Maximized Document.gs.", Tone.Info)
                        Rebuild()
                    },
                    OnRestore: () -> {
                        previewMaximized = false
                        Props.PushToast("WindowChrome", "Restored Document.gs.", Tone.Info)
                        Rebuild()
                    },
                    OnClose: () -> Props.PushToast("WindowChrome", "Close clicked on Document.gs.", Tone.Warning),
                },
                Container{
                    Padding: 14.0,
                    Class: "well",
                    Text{
                        Content: previewMaximized ? "Preview state: Maximized" : "Preview state: Restored",
                        Opacity: 0.8,
                    },
                },
            },
        }

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            Props.Section("AppBar", "Header bar with title, subtitle, and trailing action.", appBarPreview),
            Props.Section("ListRow", "Selectable rows with captions, badges, and hover actions.", listRows),
            Props.Section("Disclosure", "Controlled collapsible accordion sections.", disclosures),
            Props.Section("SplitPane", "Nested horizontal and vertical resizable panes.", nestedSplit),
            Props.Section("Drawer", "Inline slide-over panel and modal end-edge drawer.", drawerSection),
            Props.Section("StatusBar", "Clickable items, busy spinner, and popup encoding menu.", statusBarPreview),
            Props.Section("WindowChrome", "Titlebar caption controls with live callbacks.", windowChromePreview),
        }
    }
}

internal class OverlaysDialogsPageCell : Cell[GalleryContext] {
    private let outsideAnchor ElementHandle = ElementHandle()
    private let passThroughAnchor ElementHandle = ElementHandle()
    private var following bool = false
    private var outsidePopoverOpen bool = false
    private var passThroughPopoverOpen bool = false
    private var backgroundClicks int32 = 0
    private var activeDialog string = ""
    private var explicitDismiss bool = false
    private var formProjectName string = "Goo Studio"

    public init() { }

    protected override func Build() Blob {
        let density = Props.Density
        let dismissPolicy = explicitDismiss ? DialogDismissPolicy.Explicit : DialogDismissPolicy.Default

        let tooltipRow = Row{
            Gap: 10.0,
            FlexWrap: FlexWrap.Wrap,
            AlignItems: AlignItems.Center,
            Tooltip{
                Text: "Placed above the trigger",
                Placement: PortalPlacement.Top,
                Target: ActionButton{Content: "Top", Variant: ButtonVariant.Outline, Density: density},
            },
            Tooltip{
                Text: "Placed below the trigger",
                Placement: PortalPlacement.Bottom,
                Target: ActionButton{Content: "Bottom", Variant: ButtonVariant.Outline, Density: density},
            },
            Tooltip{
                Text: "Placed to the left",
                Placement: PortalPlacement.Left,
                Target: ActionButton{Content: "Left", Variant: ButtonVariant.Outline, Density: density},
            },
            Tooltip{
                Text: "Placed to the right",
                Placement: PortalPlacement.Right,
                Target: ActionButton{Content: "Right", Variant: ButtonVariant.Outline, Density: density},
            },
            Tooltip{
                Text: "Zero-delay instant tooltip",
                Placement: PortalPlacement.Top,
                Delay: TimeSpan.Zero,
                Target: ActionButton{Content: "Instant (0ms)", Variant: ButtonVariant.Primary, Density: density},
            },
            Tooltip{
                Text: "Tracks pointer position",
                Placement: PortalPlacement.Top,
                FollowCursor: true,
                Delay: TimeSpan.Zero,
                Target: Container{
                    Padding: Edges(8.0, 18.0),
                    Class: "frame",
                    Text("Follow Cursor Area (move mouse across)"),
                },
            },
        }

        let hoverCardSection = Row{
            Gap: 12.0,
            AlignItems: AlignItems.Center,
            HoverCard{
                Placement: PortalPlacement.BottomStart,
                AccessibilityName: "Maya Chen profile",
                Target: ActionButton{Content: "@maya.chen", Variant: ButtonVariant.Outline, Density: density},
                Content: Column{
                    Gap: 10.0,
                    Width: 260.0,
                    Padding: 4.0,
                    Row{
                        Gap: 10.0,
                        AlignItems: AlignItems.Center,
                        Avatar{
                            FallbackText: "MC",
                            Size: 42.0,
                            Presence: StatusState.Running,
                            Tone: Tone.Info,
                            AccessibilityName: "Maya Chen",
                        },
                        Column{
                            Gap: 2.0,
                            FlexGrow: 1.0,
                            MinWidth: 0.0,
                            Text{Content: "Maya Chen", FontWeight: 600},
                            Text{Content: "@maya.chen", FontSize: 12.0, Opacity: 0.75},
                        },
                    },
                    Text{
                        Content: "Graphics engineer building Vulkan text pipelines and declarative UI layout.",
                        Opacity: 0.85,
                    },
                    Row{
                        JustifyContent: JustifyContent.End,
                        ActionButton{
                            Content: following ? "Following" : "Follow",
                            Variant: following ? ButtonVariant.Outline : ButtonVariant.Primary,
                            Density: Density.Compact,
                            OnClick: () -> {
                                following = !following
                                Props.PushToast(
                                    following ? "Followed" : "Unfollowed",
                                    following ? "Now following @maya.chen." : "Removed @maya.chen.",
                                    Tone.Info
                                )
                                Rebuild()
                            },
                        },
                    },
                },
            },
            Text{Content: "Hover or focus the handle to open the profile card.", Opacity: 0.75},
        }

        let popoverSection = Column{
            Gap: 10.0,
            Width: Length.Percent(100.0),
            Row{
                Gap: 10.0,
                FlexWrap: FlexWrap.Wrap,
                AlignItems: AlignItems.Center,
                ActionButton{
                    Handle: outsideAnchor,
                    Content: outsidePopoverOpen ? "Close Outside Popover" : "Outside-Dismiss Popover",
                    Variant: ButtonVariant.Outline,
                    Density: density,
                    OnClick: () -> {
                        outsidePopoverOpen = !outsidePopoverOpen
                        Rebuild()
                    },
                },
                ActionButton{
                    Handle: passThroughAnchor,
                    Content: passThroughPopoverOpen ? "Close Floating Popover" : "Pass-Through Popover",
                    Variant: ButtonVariant.Primary,
                    Density: density,
                    OnClick: () -> {
                        passThroughPopoverOpen = !passThroughPopoverOpen
                        Rebuild()
                    },
                },
                ActionButton{
                    Content: "Background clicks: ${backgroundClicks}",
                    Variant: ButtonVariant.Subtle,
                    Density: density,
                    OnClick: () -> {
                        backgroundClicks++
                        Rebuild()
                    },
                },
            },
            Popover{
                Key: "outside-popover",
                Open: outsidePopoverOpen,
                Anchor: outsideAnchor,
                Placement: PortalPlacement.BottomStart,
                DismissOnOutsideClick: true,
                AccessibilityName: "Quick filters popover",
                OnOpenChange: (next bool) -> {
                    outsidePopoverOpen = next
                    Rebuild()
                },
                Content: Column{
                    Gap: 8.0,
                    Width: 230.0,
                    Text{Content: "Quick Actions", FontWeight: 600},
                    Text{Content: "Click outside or press Escape to dismiss.", Opacity: 0.8},
                    ActionButton{
                        Content: "Run Diagnostics",
                        Variant: ButtonVariant.Primary,
                        Density: Density.Compact,
                        OnClick: () -> {
                            outsidePopoverOpen = false
                            Props.PushToast("Diagnostics", "Completed quick health check.", Tone.Success)
                            Rebuild()
                        },
                    },
                },
            },
            Popover{
                Key: "passthrough-popover",
                Open: passThroughPopoverOpen,
                Anchor: passThroughAnchor,
                Placement: PortalPlacement.BottomStart,
                DismissOnOutsideClick: false,
                TakeFocus: false,
                AccessibilityName: "Floating inspector popover",
                OnOpenChange: (next bool) -> {
                    passThroughPopoverOpen = next
                    Rebuild()
                },
                Content: Column{
                    Gap: 8.0,
                    Width: 240.0,
                    Text{Content: "Floating Inspector", FontWeight: 600},
                    Text{Content: "Stays open while clicking background buttons.", Opacity: 0.8},
                    ActionButton{
                        Content: "Close",
                        Variant: ButtonVariant.Outline,
                        Density: Density.Compact,
                        OnClick: () -> {
                            passThroughPopoverOpen = false
                            Rebuild()
                        },
                    },
                },
            },
        }

        let dialogSection = Column{
            Gap: 12.0,
            Width: Length.Percent(100.0),
            Checkbox{
                Value: explicitDismiss,
                Label: "Explicit dismiss policy (disable Escape and backdrop click)",
                Density: density,
                OnChange: (next bool) -> {
                    explicitDismiss = next
                    Rebuild()
                },
            },
            Row{
                Gap: 8.0,
                FlexWrap: FlexWrap.Wrap,
                ActionButton{
                    Content: "Confirm",
                    Variant: ButtonVariant.Default,
                    Density: density,
                    OnClick: () -> {
                        activeDialog = "confirm"
                        Rebuild()
                    },
                },
                ActionButton{
                    Content: "Destructive",
                    Variant: ButtonVariant.Danger,
                    Density: density,
                    OnClick: () -> {
                        activeDialog = "destructive"
                        Rebuild()
                    },
                },
                ActionButton{
                    Content: "Form",
                    Variant: ButtonVariant.Primary,
                    Density: density,
                    OnClick: () -> {
                        activeDialog = "form"
                        Rebuild()
                    },
                },
                ActionButton{
                    Content: "Custom",
                    Variant: ButtonVariant.Outline,
                    Density: density,
                    OnClick: () -> {
                        activeDialog = "custom"
                        Rebuild()
                    },
                },
                ActionButton{
                    Content: "Fullscreen",
                    Variant: ButtonVariant.Subtle,
                    Density: density,
                    OnClick: () -> {
                        activeDialog = "fullscreen"
                        Rebuild()
                    },
                },
            },
            Dialog{
                Key: "dlg-confirm",
                Open: activeDialog == "confirm",
                Preset: DialogPreset.Confirm,
                Tone: Tone.Info,
                DismissPolicy: dismissPolicy,
                Title: "Publish Package",
                Content: Text("Publish Goo.Widgets 0.33.0 to the configured package feed?"),
                OnOpenChange: (next bool) -> {
                    if !next {
                        activeDialog = ""
                        Rebuild()
                    }
                },
                OnConfirm: () -> {
                    activeDialog = ""
                    Props.PushToast("Confirmed", "Package publish started.", Tone.Success)
                    Rebuild()
                },
                OnCancel: () -> {
                    activeDialog = ""
                    Rebuild()
                },
            },
            Dialog{
                Key: "dlg-destructive",
                Open: activeDialog == "destructive",
                Preset: DialogPreset.Destructive,
                Tone: Tone.Danger,
                DismissPolicy: dismissPolicy,
                Title: "Delete Environment",
                Content: Text("Deleting staging-eu removes all cached artifacts permanently."),
                OnOpenChange: (next bool) -> {
                    if !next {
                        activeDialog = ""
                        Rebuild()
                    }
                },
                OnConfirm: () -> {
                    activeDialog = ""
                    Props.PushToast("Deleted", "Removed staging-eu environment.", Tone.Danger)
                    Rebuild()
                },
                OnCancel: () -> {
                    activeDialog = ""
                    Rebuild()
                },
            },
            Dialog{
                Key: "dlg-form",
                Open: activeDialog == "form",
                Preset: DialogPreset.Form,
                DismissPolicy: dismissPolicy,
                Title: "Rename Workspace",
                ConfirmDisabled: String.IsNullOrWhiteSpace(formProjectName),
                Content: Column{
                    Gap: 8.0,
                    Width: Length.Percent(100.0),
                    TextField{
                        Label: "Workspace name",
                        Value: formProjectName,
                        Placeholder: "Enter name...",
                        Required: true,
                        Error: String.IsNullOrWhiteSpace(formProjectName) ? "Name cannot be empty." : nil,
                        Density: density,
                        OnChange: (next string) -> {
                            formProjectName = next
                            Rebuild()
                        },
                    },
                },
                OnOpenChange: (next bool) -> {
                    if !next {
                        activeDialog = ""
                        Rebuild()
                    }
                },
                OnConfirm: () -> {
                    let saved = formProjectName.Trim()
                    activeDialog = ""
                    Props.PushToast("Saved", "Workspace renamed to ${saved}.", Tone.Success)
                    Rebuild()
                },
                OnCancel: () -> {
                    activeDialog = ""
                    Rebuild()
                },
            },
            Dialog{
                Key: "dlg-custom",
                Open: activeDialog == "custom",
                Preset: DialogPreset.Custom,
                DismissPolicy: dismissPolicy,
                Title: "Release Notes",
                Content: Column{
                    Gap: 6.0,
                    Text("Custom dialog with caller-supplied footer actions."),
                    Text{Content: "Wave 5 adds DataGrid, TreeView, ListView, and virtual containers.", Opacity: 0.8},
                },
                Footer: Row{
                    Gap: 8.0,
                    JustifyContent: JustifyContent.End,
                    Width: Length.Percent(100.0),
                    ActionButton{
                        Content: "Copy Notes",
                        Variant: ButtonVariant.Outline,
                        Density: density,
                        OnClick: () -> Props.PushToast("Copied", "Release notes copied.", Tone.Info),
                    },
                    ActionButton{
                        Content: "Done",
                        Variant: ButtonVariant.Primary,
                        Density: density,
                        OnClick: () -> {
                            activeDialog = ""
                            Rebuild()
                        },
                    },
                },
                OnOpenChange: (next bool) -> {
                    if !next {
                        activeDialog = ""
                        Rebuild()
                    }
                },
            },
            Dialog{
                Key: "dlg-fullscreen",
                Open: activeDialog == "fullscreen",
                Preset: DialogPreset.Custom,
                Fullscreen: true,
                DismissPolicy: dismissPolicy,
                Title: "Fullscreen Inspector",
                Content: Column{
                    Gap: 10.0,
                    FlexGrow: 1.0,
                    Text("Fullscreen modal surface spanning the entire viewport."),
                    Text{Content: "Focus remains trapped until dismissed.", Opacity: 0.8},
                },
                Footer: Row{
                    JustifyContent: JustifyContent.End,
                    Width: Length.Percent(100.0),
                    ActionButton{
                        Content: "Exit Fullscreen",
                        Variant: ButtonVariant.Primary,
                        Density: density,
                        OnClick: () -> {
                            activeDialog = ""
                            Rebuild()
                        },
                    },
                },
                OnOpenChange: (next bool) -> {
                    if !next {
                        activeDialog = ""
                        Rebuild()
                    }
                },
            },
        }

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            Props.Section("Tooltip", "Four anchor placements plus zero-delay instant hover.", tooltipRow),
            Props.Section("HoverCard", "Interactive profile card with avatar and action button.", hoverCardSection),
            Props.Section("Popover", "Outside-dismissible and pass-through floating popovers.", popoverSection),
            Props.Section("Dialog", "Confirm, Destructive, Form, Custom, and Fullscreen presets.", dialogSection),
        }
    }
}

internal class MenusNavPageCell : Cell[GalleryContext] {
    private let menuAnchor ElementHandle = ElementHandle()
    private var menuOpen bool = false
    private var showGrid bool = true
    private var showRulers bool = false
    private let tabs List[NavigationItem] = List[NavigationItem]()
    private var selectedTabId string = "editor"
    private var tabSeq int32 = 5
    private var verticalTabs bool = false
    private var currentPathLeaf string = "Breadcrumb.gs"
    private var railExpanded bool = false
    private var railSelected string = "inbox"

    public init() {
        tabs.Add(NavigationItem("overview", "Overview"))
        tabs.Add(NavigationItem("editor", "GalleryShell.gs"))
        tabs.Add(NavigationItem("shader", "Panel.slang"))
        tabs.Add(NavigationItem("profiler", "Profiler"))
        tabs.Add(NavigationItem("console", "Output"))
    }

    private func handleMenuSelect(id string) {
        if id == "show-grid" {
            showGrid = !showGrid
            Props.PushToast("View updated", showGrid ? "Grid enabled." : "Grid hidden.", Tone.Info)
            Rebuild()
            return
        }
        if id == "show-rulers" {
            showRulers = !showRulers
            Props.PushToast("View updated", showRulers ? "Rulers enabled." : "Rulers hidden.", Tone.Info)
            Rebuild()
            return
        }
        Props.PushToast("Menu action", "Activated ${id}.", Tone.Info)
    }

    private func addTab() {
        tabSeq++
        let id = "tab-${tabSeq}"
        tabs.Add(NavigationItem(id, "Untitled ${tabSeq}.gs"))
        selectedTabId = id
        Props.PushToast("Tab added", "Opened Untitled ${tabSeq}.gs.", Tone.Info)
        Rebuild()
    }

    private func closeTab(id string) {
        for i in 0 ... tabs.Count {
            if tabs[i].Id == id {
                let label = tabs[i].Label ?? id
                tabs.RemoveAt(i)
                if selectedTabId == id {
                    if tabs.Count > 0 {
                        let nextIdx = Math.Min(i, tabs.Count - 1)
                        selectedTabId = tabs[nextIdx].Id
                    } else {
                        selectedTabId = ""
                    }
                }
                Props.PushToast("Tab closed", "Closed ${label}.", Tone.Neutral)
                Rebuild()
                return
            }
        }
    }

    private func reorderTab(reorder TabReorder) {
        var fromIdx = -1
        for i in 0 ... tabs.Count {
            if tabs[i].Id == reorder.Id {
                fromIdx = i
                break
            }
        }
        if fromIdx < 0 {
            return
        }
        let targetIdx = Math.Clamp(reorder.Index, 0, tabs.Count - 1)
        if fromIdx == targetIdx {
            return
        }
        let moved = tabs[fromIdx]
        tabs.RemoveAt(fromIdx)
        tabs.Insert(targetIdx, moved)
        Props.PushToast("Tab reordered", "Moved ${moved.Label ?? moved.Id} to position ${targetIdx + 1}.", Tone.Info)
        Rebuild()
    }

    private func breadcrumbSiblings(id string) IReadOnlyList[BreadcrumbItem] {
        return switch id {
            case "packages": []BreadcrumbItem{
                BreadcrumbItem("packages", "packages"),
                BreadcrumbItem("samples", "samples"),
                BreadcrumbItem("tests", "tests"),
            }
            case "navigation": []BreadcrumbItem{
                BreadcrumbItem("navigation", "Navigation"),
                BreadcrumbItem("layout", "Layout"),
                BreadcrumbItem("data", "Data"),
            }
            case "breadcrumb": []BreadcrumbItem{
                BreadcrumbItem("breadcrumb", "Breadcrumb.gs"),
                BreadcrumbItem("tabbar", "TabBar.gs"),
                BreadcrumbItem("menubutton", "MenuButton.gs"),
            }
            default: []BreadcrumbItem{}
        }
    }

    protected override func Build() Blob {
        let density = Props.Density

        let anchoredMenuSection = Row{
            Gap: 10.0,
            AlignItems: AlignItems.Center,
            FlexWrap: FlexWrap.Wrap,
            ActionButton{
                Handle: menuAnchor,
                Content: "View Menu",
                Variant: ButtonVariant.Outline,
                Density: density,
                OnClick: () -> {
                    menuOpen = !menuOpen
                    Rebuild()
                },
            },
            Badge(showGrid ? "Grid: On" : "Grid: Off", showGrid ? Tone.Success : Tone.Neutral),
            Badge(showRulers ? "Rulers: On" : "Rulers: Off", showRulers ? Tone.Success : Tone.Neutral),
            Menu{
                Open: menuOpen,
                Anchor: menuAnchor,
                AccessibilityName: "View options",
                Items: []MenuItem{
                    MenuItem{Id: "show-grid", Label: "Show Grid", Checked: showGrid, Shortcut: "Ctrl+G"},
                    MenuItem{Id: "show-rulers", Label: "Show Rulers", Checked: showRulers, Shortcut: "Ctrl+R"},
                    MenuItem.Divider("div-view"),
                    MenuItem{Id: "format", Label: "Format Document", Shortcut: "Shift+Alt+F"},
                    MenuItem{
                        Id: "export",
                        Label: "Export As",
                        Children: []MenuItem{
                            MenuItem("export-png", "PNG Image"),
                            MenuItem("export-svg", "SVG Vector"),
                            MenuItem("export-pdf", "PDF Document"),
                        },
                    },
                },
                OnSelect: (id string) -> handleMenuSelect(id),
                OnOpenChange: (next bool) -> {
                    menuOpen = next
                    Rebuild()
                },
            },
        }

        let menuButtonSection = Row{
            Gap: 10.0,
            AlignItems: AlignItems.Center,
            FlexWrap: FlexWrap.Wrap,
            MenuButton{
                Content: "Actions",
                Variant: ButtonVariant.Default,
                Density: density,
                Items: []MenuItem{
                    MenuItem{Id: "dup", Label: "Duplicate", Shortcut: "Ctrl+D"},
                    MenuItem{Id: "rename", Label: "Rename", Shortcut: "F2"},
                    MenuItem.Divider("div-act"),
                    MenuItem("archive", "Archive"),
                },
                OnSelect: (id string) -> Props.PushToast("MenuButton", "Selected ${id}.", Tone.Info),
            },
            MenuButton{
                Content: "Run Build",
                Variant: ButtonVariant.Primary,
                Density: density,
                ArrowAccessibilityName: "More build targets",
                OnPrimaryClick: () -> Props.PushToast("Primary build", "Running default debug build.", Tone.Success),
                Items: []MenuItem{
                    MenuItem("release", "Build Release"),
                    MenuItem("clean", "Clean & Rebuild"),
                    MenuItem("pack", "Pack NuGet"),
                },
                OnSelect: (id string) -> Props.PushToast("Build target", "Triggered ${id}.", Tone.Info),
            },
            MenuButton{
                AccessibilityName: "Workspace switcher",
                Density: density,
                Trigger: Row{
                    Gap: 6.0,
                    AlignItems: AlignItems.Center,
                    Avatar{FallbackText: "GW", Size: 22.0, Tone: Tone.Info},
                    Text("Workspace"),
                },
                Items: []MenuItem{
                    MenuItem("ws-main", "goo-widgets"),
                    MenuItem("ws-core", "goo-gsharp"),
                    MenuItem.Divider("div-ws"),
                    MenuItem("ws-prefs", "Preferences"),
                },
                OnSelect: (id string) -> Props.PushToast("Workspace", "Switched to ${id}.", Tone.Info),
            },
        }

        var selectedTabLabel = "None"
        for item in tabs {
            if item.Id == selectedTabId {
                selectedTabLabel = item.Label ?? item.Id
                break
            }
        }
        let tabBarWidget = TabBar{
            Items: tabs.ToArray(),
            SelectedId: selectedTabId,
            Placement: verticalTabs ? TabPlacement.Start : TabPlacement.Top,
            PinnedIds: []string{"overview"},
            DirtyIds: []string{"editor"},
            OverflowMenu: true,
            Density: density,
            OnSelect: (id string) -> {
                selectedTabId = id
                Rebuild()
            },
            OnAdd: () -> addTab(),
            OnClose: (id string) -> closeTab(id),
            OnReorder: (reorder TabReorder) -> reorderTab(reorder),
        }
        let tabBody = Container{
            FlexGrow: 1.0,
            MinWidth: 0.0,
            Padding: 14.0,
            Class: "well",
            Column{
                Gap: 4.0,
                Text{Content: "Active tab: ${selectedTabLabel}", FontWeight: 600},
                Text{
                    Content: "Overview is pinned. GalleryShell.gs shows a dirty dot. Use Ctrl+Shift+Arrow to reorder.",
                    Opacity: 0.75,
                },
            },
        }
        let tabLayout Blob = if verticalTabs {
            Row{Width: Length.Percent(100.0), AlignItems: AlignItems.Stretch, tabBarWidget, tabBody}
        } else {
            Column{Width: Length.Percent(100.0), tabBarWidget, tabBody}
        }

        let tabSection = Column{
            Gap: 10.0,
            Width: Length.Percent(100.0),
            Row{
                Gap: 8.0,
                AlignItems: AlignItems.Center,
                ToggleButton{
                    Value: verticalTabs,
                    Content: verticalTabs ? "Placement: Start" : "Placement: Top",
                    Variant: ButtonVariant.Outline,
                    Density: density,
                    OnChange: (next bool) -> {
                        verticalTabs = next
                        Rebuild()
                    },
                },
            },
            Card{Variant: CardVariant.Frame, Content: tabLayout},
        }

        let breadcrumbSection = Column{
            Gap: 10.0,
            Width: Length.Percent(100.0),
            Column{
                Gap: 4.0,
                Width: Length.Percent(100.0),
                Text{Content: "Standard path", FontWeight: 600, FontSize: 12.0, Opacity: 0.8},
                Container{
                    Width: Length.Percent(100.0),
                    Padding: 8.0,
                    Class: "frame",
                    Breadcrumb{
                        Items: []BreadcrumbItem{
                            BreadcrumbItem("workspace", "Workspace"),
                            BreadcrumbItem("src", "src"),
                            BreadcrumbItem("navigation", "Navigation"),
                            BreadcrumbItem("breadcrumb", currentPathLeaf),
                        },
                        OnSelect: (id string) -> {
                            Props.PushToast("Breadcrumb", "Navigated to ${id}.", Tone.Info)
                        },
                    },
                },
            },
            Column{
                Gap: 4.0,
                Width: Length.Percent(100.0),
                Text{
                    Content: "Collapsed with sibling menus (chevrons appear only on folders with siblings)",
                    FontWeight: 600,
                    FontSize: 12.0,
                    Opacity: 0.8,
                },
                Container{
                    Width: Length.Percent(100.0),
                    MaxWidth: 420.0,
                    Padding: 8.0,
                    Class: "frame",
                    Breadcrumb{
                        KeepStart: 1,
                        KeepEnd: 2,
                        Items: []BreadcrumbItem{
                            BreadcrumbItem("workspace", "Workspace"),
                            BreadcrumbItem("packages", "packages"),
                            BreadcrumbItem("goo-widgets", "goo-widgets"),
                            BreadcrumbItem("src", "src"),
                            BreadcrumbItem("navigation", "Navigation"),
                            BreadcrumbItem("breadcrumb", currentPathLeaf),
                        },
                        SiblingItems: (id string) -> breadcrumbSiblings(id),
                        OnSelect: (id string) -> {
                            if id == "breadcrumb" || id == "tabbar" || id == "menubutton" {
                                currentPathLeaf = switch id {
                                    case "tabbar": "TabBar.gs"
                                    case "menubutton": "MenuButton.gs"
                                    default: "Breadcrumb.gs"
                                }
                            }
                            Props.PushToast("Breadcrumb", "Navigated to ${id}.", Tone.Info)
                            Rebuild()
                        },
                    },
                },
            },
        }

        let railPreview = Column{
            Gap: 10.0,
            Width: Length.Percent(100.0),
            Row{
                Gap: 8.0,
                FlexWrap: FlexWrap.Wrap,
                AlignItems: AlignItems.Center,
                ToggleButton{
                    Value: railExpanded,
                    Content: railExpanded ? "Mode: Expanded" : "Mode: Compact",
                    Variant: ButtonVariant.Outline,
                    Density: density,
                    OnChange: (next bool) -> {
                        railExpanded = next
                        Rebuild()
                    },
                },
                ActionButton{
                    Content: "Open Command Palette",
                    Trailing: Kbd(Key.K, KeyModifiers.Ctrl),
                    Variant: ButtonVariant.Primary,
                    Density: density,
                    OnClick: () -> Props.OpenPalette(),
                },
            },
            Row{
                Width: Length.Percent(100.0),
                Height: 220.0,
                Class: "frame",
                AlignItems: AlignItems.Stretch,
                NavigationRail{
                    Expanded: railExpanded,
                    SelectedId: railSelected,
                    Density: density,
                    AccessibilityName: "Mini preview rail",
                    Items: []NavigationItem{
                        NavigationItem{
                            Id: "inbox",
                            Label: "Inbox",
                            Icon: Text{Content: "IN", FontSize: 11.0, FontWeight: 600},
                            Badge: "4",
                        },
                        NavigationItem{
                            Id: "builds",
                            Label: "Builds",
                            Icon: Text{Content: "BD", FontSize: 11.0, FontWeight: 600},
                        },
                        NavigationItem{
                            Id: "metrics",
                            Label: "Metrics",
                            Icon: Text{Content: "MT", FontSize: 11.0, FontWeight: 600},
                        },
                    },
                    BottomItems: []NavigationItem{
                        NavigationItem{
                            Id: "settings",
                            Label: "Settings",
                            Icon: Text{Content: "ST", FontSize: 11.0, FontWeight: 600},
                        },
                    },
                    OnSelect: (id string) -> {
                        railSelected = id
                        Props.PushToast("NavigationRail", "Selected ${id}.", Tone.Info)
                        Rebuild()
                    },
                },
                Column{
                    FlexGrow: 1.0,
                    MinWidth: 0.0,
                    Padding: 16.0,
                    Gap: 6.0,
                    Class: "well",
                    Text{Content: "Section: ${railSelected}", FontWeight: 600},
                    Text{
                        Content: railExpanded ? "Expanded rail with full labels and badges." : "Compact icon-only rail.",
                        Opacity: 0.8,
                    },
                },
            },
        }

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            Props.Section("Menu", "Anchored checkable items, shortcuts, dividers, and submenu.", anchoredMenuSection),
            Props.Section("MenuButton", "Standard dropdown, split button, and custom trigger.", menuButtonSection),
            Props.Section("TabBar", "Closeable, pinned, dirty, reorderable tabs with overflow.", tabSection),
            Props.Section("Breadcrumb", "Middle-segment overflow collapse with sibling menus.", breadcrumbSection),
            Props.Section(
                "NavigationRail & CommandPalette",
                "Compact vs expanded rail preview and palette trigger.",
                railPreview
            ),
        }
    }
}
