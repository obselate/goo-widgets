package Goo.Widgets.Consumer

import Goo
import Goo.Widgets
import Goo.Widgets.Actions
import Goo.Widgets.Data
import Goo.Widgets.Feedback
import Goo.Widgets.Icons
import Goo.Widgets.Inputs
import Goo.Widgets.Layout
import Grid = Goo.Widgets.Layout.Grid
import Goo.Widgets.Media
import Goo.Widgets.Navigation
import System
import System.Globalization

internal class SliderProbe : Slider {
    internal func Render(input SliderInput) Blob -> base.Build(input)
}

internal class RadioDefaultsProbe : RadioGroup {
    internal func Render(input RadioGroupInput) Blob -> base.Build(input)
}

internal class ToggleDefaultsProbe : ToggleGroup {
    internal func Render(input ToggleGroupInput) Blob -> base.Build(input)
}

func StructDefaultContracts() {
    var moved string?
    let focus = RovingFocus{
        Ids: []string{"first", "last"},
        ActiveId: "last",
        OnMove: (id string) -> { moved = id },
    }
    Require(focus.Handle(KeyEvent{Key: Key.Right}) && moved == "first", "Omitted roving defaults did not wrap horizontally.")
    Require(!focus.Handle(KeyEvent{Key: Key.Down}), "Default horizontal focus accepted a vertical key.")
    Require(!(focus with{Wrap = false}).Handle(KeyEvent{Key: Key.Right}), "Explicit false wrap was lost.")
    Require((focus with{Orientation = AccessibilityOrientation.Unspecified}).Handle(KeyEvent{Key: Key.Down}),
        "Explicit unspecified orientation was lost.")
    let radio = RadioDefaultsProbe{}.Render(RadioGroupInput{})
    let toggle = ToggleDefaultsProbe{}.Render(ToggleGroupInput{})
    Require(radio.Accessibility!!.Orientation == AccessibilityOrientation.Vertical, "Omitted radio orientation was lost.")
    Require(toggle.Accessibility!!.Orientation == AccessibilityOrientation.Horizontal, "Omitted toggle orientation was lost.")
    Require(Banner{}.Build().Accessibility!!.Live == AccessibilityLive.Polite, "Omitted banner live default was lost.")
    Require(Alert{}.Build().Accessibility!!.Live == AccessibilityLive.Polite, "Omitted alert live default was lost.")
    Require(InlineMessage{}.Build().Accessibility!!.Live == AccessibilityLive.Polite, "Omitted inline live default was lost.")
    Require(Banner{Live: false}.Build().Accessibility!!.Live == AccessibilityLive.Off, "Explicit false live was lost.")
    Require((Grid{}.Build() as Container)!!.Children.Count == 0, "Omitted grid arrays did not resolve to empty.")
}

func Require(condition bool, message string) {
    if !condition {
        throw InvalidOperationException(message)
    }
}

func InvokeKeyBinding(blob Blob, key Key) bool {
    for binding in blob.KeyBindings ?? []KeyBinding{} {
        if binding.Key == key && NoModifiers(binding.Modifiers) {
            binding.OnPress?.Invoke()
            return true
        }
    }
    return false
}

func HasKeyBinding(blob Blob, key Key, release bool = false) bool {
    for binding in blob.KeyBindings ?? []KeyBinding{} {
        if binding.Key == key && NoModifiers(binding.Modifiers) {
            return (binding.OnPress != nil || binding.OnRelease != nil) && (!release || binding.OnRelease != nil)
        }
    }
    return false
}

func NoModifiers(modifiers KeyModifiers) bool ->
!modifiers.Alt && !modifiers.Shift && !modifiers.Ctrl && !modifiers.Super

internal class ApplicationHost : Cell {
    private let content Cell

    public init(content Cell) {
        this.content = content
    }

    public override func Build() Blob -> Container{
        Width: Percent(100),
        Height: Percent(100),
        Cell.Mount[Cell]("application-host", () -> content),
    }
}

func ApplicationRoot(content Cell) ApplicationHost -> ApplicationHost(content)

func PackageComposition() {
    var activations int32 = 0
    var radius float64 = -1.0
    let original = ActionButton{
        Content: "Original",
        OnClick: () -> {
            activations++
        }
    }
    let derived = original with{
        Content = "Save",
        BorderRadius = 0.0,
        TransitionMs = 0.0,
        CreateText = (resolved ActionButton) -> {
            radius = resolved.BorderRadius ?? -1.0
            return Text{Content: resolved.Content ?? "", FontWeight: 700}
        },
    }
    let first = (derived.Build() as Button)!!
    let second = (derived.Build() as Button)!!
    Require(original.Content == "Original", "Copy-update mutated the original widget.")
    Require(first != second, "Build reused a mutable root.")
    Require(first.Children[0] != second.Children[0], "Build reused a mutable default child.")
    Require(radius == 0.0 && first.TransitionMs == 0.0, "Explicit zero customization was lost.")
    Require(first.Accessibility?.Name == "Save", "Semantic button name was lost across the package boundary.")
    first.OnClick?.Invoke()
    Require(activations == 1, "Packaged button lost its callback.")
    Require(
        first.Handle != nil && HasKeyBinding(first, Key.Enter) && HasKeyBinding(first, Key.Space, true),
        "Packaged button did not expose handle-based Enter and Space activation."
    )
    var customBinding bool
    let customButton = Button{
        OnClick: () -> { },
        KeyBindings: []KeyBinding{KeyBinding{Key: Key.H, OnPress: () -> customBinding = true},},
    }
    WidgetKeyBindings.BindActivation(customButton)
    Require(
        InvokeKeyBinding(customButton, Key.H) && customBinding
        && HasKeyBinding(customButton, Key.Enter) && HasKeyBinding(customButton, Key.Space, true),
        "Activation policy replaced a custom primitive binding."
    )

    var enabled bool = false
    let toggle = ToggleSwitch{
        AccessibilityName: "Updates",
        Value: enabled,
        OnChange: (value bool) -> {
            enabled = value
        }
    }
    let before = (toggle.Build() as Button)!!
    before.OnClick?.Invoke()
    let after = ((toggle with{Value = enabled}).Build() as Button)!!
    Require(
        enabled && after.Accessibility?.Checked == AccessibilityChecked.True,
        "Controlled toggle did not reflect host state."
    )

    var edited string = ""
    var entry TextEntry?
    TextField{
        Label: "Name",
        Value: "before",
        OnChange: (value string) -> edited = value,
        ConfigureEntry: (resolved TextField, prepared TextEntry) -> {
            entry = prepared
        },
    }.Build()
    entry!!.OnChange?.Invoke("after")
    Require(edited == "after", "Custom text entry lost the controlled edit callback.")

    let widgets = []Blob{
        Badge{}.Build(),
        ProgressBar{}.Build(),
        Avatar{}.Build(),
        ActionButton{}.Build(),
        ToggleSwitch{}.Build(),
        Banner{}.Build(),
        AsyncImage{}.Build(),
        TextField{}.Build(),
        ListRow{}.Build(),
        SectionHeader{}.Build(),
        Drawer{}.Build(),
        DismissibleContextBar{}.Build(),
        Chip{}.Build(),
        AppBar{}.Build(),
        Stepper{}.Build(),
        UploadTile{}.Build(),
        EmptyState{}.Build(),
        SearchList{}.Build(),
    }
    Require(widgets.Length == 18, "A category was omitted from the package composition scenario.")
}

func NumericAndIdentityRegressions() {
    var observed float64 = -1.0
    ProgressBar{
        Value: Double.NaN,
        CreateFill: (resolved ProgressBar) -> {
            observed = resolved.Value
            return Container{}
        },
    }.Build()
    Require(observed == 0.0, "NaN escaped ProgressBar normalization.")

    var rejected bool = false
    try {
        RunContracts(
            () -> {},
            content: SearchList{
                Items: []SelectionItem{
                    SelectionItem{Id: "duplicate", Label: "First"},
                    SelectionItem{Id: "duplicate", Label: "Second"},
                }
            }.Build()
        )
    } catch (error ArgumentException) {
        rejected = true
    }
    Require(rejected, "Duplicate virtual-list identifiers reached Goo reconciliation.")

    var empty Container?
    RunContracts(
        () -> {},
        content: SearchList{
            Items: []SelectionItem{SelectionItem{Id: "one", Label: "First", Detail: "Document"}},
            Query: "missing",
            EmptyText: "Nothing found",
            CreateRoot: (input SearchList, root Container) -> {
                empty = root
                return root
            },
        }.Build()
    )
    let renderedRoot = empty
    Require(
        renderedRoot != nil && renderedRoot.Children.Count == 2 && (renderedRoot.Children[1] as Text)!!.Content == "Nothing found",
        "No-match search did not replace its virtual viewport with the empty state."
    )
}

func MaterialIconRegressions() {
    let names = MaterialIcons.Names()
    Require(names.Length == 4128, "Packaged Material icon resource count changed.")
    let tint = Color.Parse("#22c55e")
    for name in names {
        let icon = MaterialIcons.Create(name, 18.0, tint)
        Require(
            icon.Path.ViewBoxWidth > 0.0 && icon.Path.ViewBoxHeight > 0.0,
            "Material icon has no usable SVG view box: " + name
        )
    }

    let first = MaterialIcons.Create("add", 18.0, tint)
    let second = MaterialIcons.Create("add", 18.0, tint)
    Require(first != second, "Material icon factory reused a mutable Shape.")
    let button = (IconButton{AccessibilityName: "Add item", Icon: first}.Build() as Button)!!
    Require(button.Children.Count == 1, "IconButton did not preserve its icon child.")
    let buttonIcon = (button.Children[0] as Shape)!!
    Require(buttonIcon == first, "IconButton replaced its supplied icon.")
    Require(button.Accessibility?.Name == "Add item", "IconButton lost its accessible name.")
    Require(buttonIcon.Accessibility?.Hidden == true, "IconButton icon was not decorative.")

    for state in[]AccessibilityChecked{AccessibilityChecked.True, AccessibilityChecked.Mixed} {
        let checkbox = (Checkbox{Value: state}.Build() as Button)!!
        Require(
            checkbox.Children.Count == 1 && (checkbox.Children[0] as Container)!!.Children[0] is Shape,
            "Checkbox fell back to a font glyph for its state mark."
        )
    }
    let customMark = Text{Content: "custom"}
    let customCheckbox = (Checkbox{Value: AccessibilityChecked.True, CheckedContent: customMark}.Build() as Button)!!
    let markSlot = ((customCheckbox.Children[0] as Container)!!.Children[0] as Container)!!
    Require(markSlot.Children[0] == customMark, "Checkbox replaced its custom mark.")

    var windowAction = ""
    let chrome = WindowChrome{
        OnMinimize: () -> {
            windowAction = "Minimize"
        },
        OnMaximize: () -> {
            windowAction = "Maximize"
        },
        OnRestore: () -> {
            windowAction = "Restore"
        },
        OnClose: () -> {
            windowAction = "Close"
        },
    }
    for maximized in[]bool{false, true} {
        let row = ((chrome with{IsMaximized = maximized}).Build() as Container)!!
        for child in row.Children {
            if child is Button {
                Require(
                    child.Children.Count == 1 && child.Children[0] is Shape,
                    "WindowChrome control lost its SVG icon."
                )
                child.OnClick?.Invoke()
                Require(windowAction == child.Accessibility?.Name, "WindowChrome icon and callback disagree.")
            }
        }
        Require(
            row.Children[2].Accessibility?.Name == if maximized {
                "Restore"
            } else {
                "Maximize"
            },
            "WindowChrome did not switch its maximize control state."
        )
    }
}

internal class ContractHost : Cell {
    private let action Action
    internal var Complete bool
    internal var Content Blob?

    internal init(action Action) {
        this.action = action
    }

    public override func Build() Blob {
        if !Complete {
            action()
            Complete = true
        }
        return Content ?? Container{}
    }
}

func RunContracts(action Action, theme Theme? = nil, content Blob? = nil) {
    using let embedded = ThemePreferenceHost()
    embedded.Resize(320, 240, 320, 240)
    let host = ContractHost(action){Content = content}
    let window = Window{Root: host}
    ConsumerThemes.Attach(window, theme)
    window.Attach(embedded)
    embedded.RenderFrame(0.016)
    Require(host.Complete, "Retained contract build did not run.")
}

func Main() {
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_FOCUS") == "1" {
        FocusGoldens()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_RETAIN_ALLOC") == "1" {
        RetainedAllocationContracts()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_TOKENS") == "1" {
        TokenInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_NAVIGATION") == "1" {
        NavigationInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_CHOICES") == "1" {
        ChoiceInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_FEEDBACK_IDENTITY") == "1" {
        FeedbackIdentityInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_RADIUS") == "1" {
        ThemeRadiusCapture()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_THEME_CATALOG") == "1" {
        ThemeCatalogContracts()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_THEME") == "1" {
        ThemeInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_TEXT_SURFACES") == "1" {
        TextSurfaceInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_FIELDS") == "1" {
        TextFieldAccessibility()
        FieldInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_GALLERY_FEEDBACK") == "1" {
        GalleryFeedbackInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_CHROME") == "1" {
        ChromeInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_MARKDOWN") == "1" {
        MarkdownInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_CALENDAR") == "1" {
        CalendarInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_COMBOBOX") == "1" {
        ComboBoxInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_LAYOUT") == "1" {
        LayoutInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_MODAL_CLIPBOARD") == "1" {
        ModalClipboardInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_OVERLAYS") == "1" {
        OverlayInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_PATH_ACTIONS") == "1" {
        PathActionsInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_POPUPS") == "1" {
        PopupInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_DATA_GRID") == "1" {
        DataGridInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_DATA_GRID_CONTRACTS") == "1" {
        RunContracts(DataGridContracts)
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_LISTS") == "1" {
        ListViewInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_TREE") == "1" {
        TreeViewInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_TIME_AXIS") == "1" {
        TimeAxisInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_GRID_CHARTS") == "1" {
        GridChartInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_COMPOSITES") == "1" {
        CompositeInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_TOUCH_EDITING") == "1" {
        TouchEditingInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_GRAPH_TOUCH") == "1" {
        GraphTouchInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_SEARCHLIST_BENCH") == "1" {
        SearchListBenchmarks()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_SEARCHLIST") == "1" {
        SearchListInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_VIRTUAL") == "1" {
        VirtualInteractions()
        return
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_DISCLOSURE") == "1" {
        DisclosureInteractions()
        return
    }
    ThemeFocusContracts()
    ThemeRadiusContracts()
    SelectedTextContracts()
    TouchEditingOwnership()
    ReceivedElementContracts()
    NavigationRailOwnership()
    let emptyPaths = Container(){
        Cell.Mount[BreadcrumbInput, Breadcrumb]("breadcrumb-default", BreadcrumbInput{}),
        Cell.Mount[BreadcrumbInput, Breadcrumb]("breadcrumb-empty", BreadcrumbInput{Items: []BreadcrumbItem{}}),
        Cell.Mount[BreadcrumbInput, PathBar]("path-default", BreadcrumbInput{}),
        Cell.Mount[BreadcrumbInput, PathBar]("path-empty", BreadcrumbInput{Items: []BreadcrumbItem{}})
    }
    RunContracts(
        () -> {
            CalendarContracts()
            WindowChromeContracts()
            MarkdownContracts()
            ComboBoxContracts()
            OverlayContracts()
            PackageComposition()
            StructDefaultContracts()
            NumericAndIdentityRegressions()
            MaterialIconRegressions()
            TextAreaOwnership()
            TabBarContracts()
            GridChartContracts()
            TimeAxisContracts()
            TreeViewContracts()
            FuzzyMatchContracts()
            DataGridContracts()
            VirtualContracts()
            SliderInteractions()
            WidgetErgonomics()
        },
        nil,
        emptyPaths
    )
    RunContracts(MirroredSliderKeys, ConsumerThemes.DefaultRtl())
    let savedCulture = CultureInfo.CurrentCulture
    CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("de-DE")
    try {
        RunContracts(LocalizedSliderValue)
    } finally {
        CultureInfo.CurrentCulture = savedCulture
    }
    if Environment.GetEnvironmentVariable("GOO_WIDGETS_WINDOW") == "1" {
        WindowInteractions()
    }
    Console.WriteLine(
        "PASS: packaged G# composition, icons, copy-update, callbacks, numeric and virtual identity regressions."
    )
}

func SliderInteractions() {
    let slider = SliderProbe{}
    var changed float64 = -1.0
    var committed float64 = -1.0
    let input = SliderInput{
        Value: 0.0,
        Step: 0.3,
        OnChange: (value float64) -> {
            changed = value
        },
        OnCommit: (value float64) -> {
            committed = value
        },
    }
    let root = slider.Render(input)
    Require(InvokeKeyBinding(root, Key.End), "Slider did not expose an End binding.")
    Require(changed == 1.0 && committed == 1.0, "End did not reach a range endpoint between steps.")
    Require(InvokeKeyBinding(root, Key.Home), "Slider did not expose a Home binding.")
    Require(changed == 0.0 && committed == 0.0, "Home did not return to the exact minimum.")
    let invalidAccepted = root.Accessibility!!.OnAction!!(AccessibilityActionRequest.SetValue("NaN"))
    Require(!invalidAccepted && committed == 0.0, "Accessible NaN changed a slider value.")
    let accepted = root.Accessibility!!.OnAction!!(AccessibilityActionRequest.SetValue("0.6"))
    Require(accepted && Math.Abs(committed - 0.6) < 0.000001, "Accessible value change was not committed.")

    let disabled = slider.Render(input with{Disabled = true})
    Require(InvokeKeyBinding(disabled, Key.End), "Disabled slider did not retain its explicit key policy.")
    Require(Math.Abs(committed - 0.6) < 0.000001, "A disabled slider handled a key.")
}

func MirroredSliderKeys() {
    var committed float64 = -1.0
    let root = SliderProbe{}.Render(SliderInput{
        Value: 0.5,
        Step: 0.1,
        OnCommit: (value float64) -> {
            committed = value
        },
    })
    Require(InvokeKeyBinding(root, Key.Left) && Math.Abs(committed - 0.6) < 0.000001,
        "Left did not increase a right-to-left slider.")
}

func LocalizedSliderValue() {
    let root = SliderProbe{}.Render(SliderInput{Value: 0.5})
    Require(root.Accessibility!!.Range?.Text == "0,5", "Slider value ignored Theme.Culture.")
}
