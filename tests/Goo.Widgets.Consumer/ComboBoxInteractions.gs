package Goo.Widgets.Consumer

import Goo
import Goo.Widgets
import Goo.Widgets.Inputs
import Goo.Widgets.Layout
import Hexa.NET.SDL3
import System
import System.Collections.Generic
import System.Runtime.InteropServices

internal class ComboBoxProbe : ComboBox {
    internal func Render(input ComboBoxInput) Blob -> base.Build(input)
}

func ComboBoxContracts() {
    using let probe = ComboBoxProbe()
    var rejected bool
    try {
        probe.Render(ComboBoxInput{Items: []ComboBoxOption{ComboBoxOption{Id: "a"}, ComboBoxOption{Id: "a"}}})
    } catch (error ArgumentException) {
        rejected = true
    }
    Require(rejected, "ComboBox accepted duplicate IDs")
    rejected = false
    try {
        probe.Render(ComboBoxInput{Width: Double.NaN})
    } catch (error ArgumentException) {
        rejected = true
    }
    Require(rejected, "ComboBox accepted a nonfinite width")
    let root = (probe.Render(ComboBoxInput{Disabled: true, Placeholder: "Pick a target"}) as Container)!!
    let trigger = (root.Children[0] as Button)!!
    Require(
        trigger.Disabled &&
            trigger.Accessibility!!.Role == AccessibilityRole.ComboBox &&
            trigger.Accessibility!!.Value == "Pick a target",
        "ComboBox lost disabled placeholder/role semantics"
    )
}

internal class ComboBoxHost : Cell {
    internal let Source ElementHandle = ElementHandle()
    internal let Before ElementHandle = ElementHandle()
    internal var Trigger Button?
    internal var Search TextEntry?
    internal var Panel Container?
    internal let Rows Dictionary[string, Container] = Dictionary[string, Container]()
    internal var IsOpen bool
    internal var Selected string = "beta"
    internal var Commits int32
    internal var Large bool
    internal var Searchable bool
    internal var Disabled bool
    internal var Empty bool
    internal var Show bool = true
    internal var Placement PopoverPlacement
    internal var Query string = ""
    internal var BackgroundClicks int32
    internal var WidePanel bool
    private func Open(value bool) {
        IsOpen = value
        Rebuild()
    }

    private func Select(value string) {
        Selected = value
        Commits++
        Rebuild()
    }

    private func QueryChanged(value string) {
        Query = value
        Rebuild()
    }

    private func CaptureTrigger(input ComboBoxInput, prepared Button) {
        Trigger = prepared
    }

    private func CaptureSearch(input ComboBoxInput, prepared TextEntry) {
        Search = prepared
    }

    private func CapturePanel(input ComboBoxInput, prepared Container) {
        Panel = prepared
        if WidePanel {
            prepared.MinWidth = 600.0
        }
    }

    private func CaptureRow(input ComboBoxInput, item ComboBoxOption, prepared Container) {
        Rows[item.Id!!] = prepared
    }

    private func Options()[]ComboBoxOption {
        if Empty {
            return []ComboBoxOption{}
        }
        if !Large {
            return []ComboBoxOption{
                ComboBoxOption{Id: "alpha", Label: "Alpha"},
                ComboBoxOption{Id: "locked", Label: "Locked", Disabled: true},
                ComboBoxOption{Id: "beta", Label: "Beta"},
                ComboBoxOption{Id: "gamma", Label: "Gamma", Content: Text{Content: "Gamma · custom", Color: Color.Parse("#86efac")}}
            }
        }
        let items = [1500]ComboBoxOption
        for index in 0 ... items.Length {
            items[index] = ComboBoxOption{
                Id: "item-" + index.ToString(),
                Label: "Option " + index.ToString("D4"),
                Disabled: index % 100 == 0
            }
        }
        return items
    }

    public override func Build() Blob {
        let root = Container{
            Width: Percent(100),
            Height: Percent(100),
            Padding: 24.0,
            Gap: 16.0,
            BackgroundColor: Color.Parse("#111318"),
            Color: Color.Parse("#fafafa"),
            Text{Key: "title", Content: "ComboBox · controlled selection", FontSize: 24.0, FontWeight: 700},
            Text{
                Key: "hint",
                Content: "Open, navigate, cancel or commit. Search narrows 1,500 virtual options.",
                Color: Color.Parse("#a1a1aa")
            },
            Button{
                Key: "before",
                Handle: Before,
                Height: 36.0,
                Width: 160.0,
                BackgroundColor: Color.Parse("#27272a"),
                OnClick: () -> {
                    BackgroundClicks++
                },
                Text{Content: "Background action"}
            }
        }
        if Show {
            root.Children.Add(
                Container{
                    Key: "source",
                    Handle: Source,
                    Width: 360.0,
                    Height: 52.0,
                    Overflow: Overflow.Hidden,
                    BorderWidth: 4.0,
                    BorderColor: Color.Parse("#7c3aed"),
                    Transform: PanelTransform{TranslateX: 12.0, TranslateY: 6.0},
                    Cell.Mount[ComboBoxInput, ComboBox](
                        "combo",
                        ComboBoxInput{
                            Width: 320.0,
                            PopupHeight: 250.0,
                            Placement: Placement,
                            SelectedId: Selected,
                            OnSelect: Select,
                            Items: Options(),
                            Open: IsOpen,
                            OnOpenChange: Open,
                            Query: Query,
                            OnQueryChange: QueryChanged,
                            Searchable: Searchable,
                            Disabled: Disabled,
                            AccessibilityName: "Target selector",
                            ConfigureTrigger: CaptureTrigger,
                            ConfigureRow: CaptureRow,
                            ConfigureSearch: CaptureSearch,
                            ConfigurePopup: CapturePanel,
                        }
                    )
                }
            )
        }
        return root
    }
}

func SelectorFindRole(node AccessibilityNode?, role AccessibilityRole) AccessibilityNode? {
    guard let node = node else {
        return nil
    }
    if node.Role == role {
        return node
    }
    for child in node.Children {
        if let found = SelectorFindRole(child, role) {
            return found
        }
    }
    return nil
}

func SelectorCountRole(node AccessibilityNode?, role AccessibilityRole) int32 {
    guard let node = node else {
        return 0
    }
    var count = node.Role == role ? 1: 0
    for child in node.Children {
        count += SelectorCountRole(child, role)
    }
    return count
}

@StructLayout(LayoutKind.Sequential, Size: 128)
internal struct SelectorTextEvent {
    public var Type uint32
    public var Reserved uint32
    public var Timestamp uint64
    public var WindowID uint32
    public var Text nint
}

@DllImport("SDL3", EntryPoint: "SDL_PushEvent", CallingConvention: CallingConvention.Cdecl)
func SelectorPushText(ref event SelectorTextEvent) uint8;

unsafe func SelectorType(window Window, id uint32, text string) {
    Require(
        Marshal.OffsetOf[SelectorTextEvent]("Text") == Marshal.OffsetOf[SDLTextInputEvent]("Text"),
        "SDL text layout differs"
    )
    let storage = Marshal.StringToCoTaskMemUTF8(text)
    try {
        var event = SelectorTextEvent{Type: uint32(SDLEventType.TextInput), WindowID: id, Text: storage}
        Require(SelectorPushText(&event) != uint8(0), "SDL rejected text input")
        PumpFrames(window, 12)
    } finally {
        Marshal.FreeCoTaskMem(storage)
    }
}

func ComboActive(adapter SearchListSemantics, name string) bool {
    let option = FindSemantics(adapter.Tree?.Root, name)
    let entry = FindSemantics(adapter.Tree?.Root, "Search options")
    let list = SelectorFindRole(adapter.Tree?.Root, AccessibilityRole.List)
    return option != nil &&
        ((entry?.Relationships.ActiveDescendant == option.Id) || (list?.Relationships.ActiveDescendant == option.Id))
}

func ComboBoxInteractions() {
    RunContracts(ComboBoxContracts)
    let host = ComboBoxHost()
    let semantics = SearchListSemantics()
    let window = Window{
        Title: "ComboBox verification",
        Size: LayoutSize(720, 520),
        Root: host,
        AccessibilityAdapter: semantics
    }
    RunNativeWindow(window, () -> {
        window.Open()
        PumpFrames(window, 14)
        let id = OnlyNativeWindow()
        CompositeClick(window, host.Trigger!!.Handle!!)
        PumpFrames(window, 14)
        Require(host.IsOpen && ComboActive(semantics, "Beta"), "ComboBox failed to reveal its selected option")
        Require(
            host.Panel!!.Handle!!
                .BorderBox
                .Y >= host.Trigger!!.Handle!!
                .BorderBox
                .Y +
                host.Trigger!!.Handle!!
                .BorderBox
                .Height,
            "ComboBox near the top did not keep its default downward placement"
        )
        Require(
            host.Panel!!.Handle!!.BorderBox.Y + host.Panel!!.Handle!!.BorderBox.Height
            > host.Source.BorderBox.Y + host.Source.BorderBox.Height,
            "ComboBox popup remained clipped to its transformed source ancestor"
        )
        Require(FindSemantics(semantics.Tree?.Root, "Beta")!!.Selected == true, "Selected option semantics missing")
        let focus = ConsumerTheme.Read(window).FocusColor
        let beta = host.Rows["beta"].Handle!!.BorderBox
        Require(
            !ThemePoint(ThemeCapture(window), window, Math.Ceiling(beta.X), beta.Y + beta.Height / 2, focus),
            "Pointer-opened ComboBox showed the keyboard ring"
        )
        SendKey(id, SDLScancode.Up)
        PumpFrames(window, 7)
        Require(
            ComboActive(semantics, "Alpha") && host.Selected == "beta",
            "Arrow navigation selected or failed to skip a disabled option"
        )
        let alpha = host.Rows["alpha"].Handle!!.BorderBox
        Require(
            ThemePoint(ThemeCapture(window), window, Math.Ceiling(alpha.X), alpha.Y + alpha.Height / 2, focus),
            "Keyboard navigation did not show the active option ring"
        )
        SendKey(id, SDLScancode.Escape)
        PumpFrames(window, 10)
        Require(
            !host.IsOpen && host.Commits == 0 && OverlayFocus(semantics, "Target selector"),
            "ComboBox cancellation changed selection or lost focus"
        )
        SendKey(id, SDLScancode.Down)
        PumpFrames(window, 12)
        SendKey(id, SDLScancode.End)
        PumpFrames(window, 7)
        Require(ComboActive(semantics, "Gamma"), "ComboBox End failed")
        CaptureIssueProof(window, "combobox-fixed")
        SendKey(id, SDLScancode.Return)
        PumpFrames(window, 10)
        Require(
            !host.IsOpen && host.Selected == "gamma" && host.Commits == 1 && OverlayFocus(semantics, "Target selector"),
            "ComboBox commit/restore failed"
        )
        host.WidePanel = true
        CompositeClick(window, host.Trigger!!.Handle!!)
        PumpFrames(window, 12)
        Require(host.Panel!!.Handle!!.BorderBox.Width >= 599.5, "Popover replaced a custom panel MinWidth")
        Require(
            !window.PerformAccessibilityAction(
                FindSemantics(semantics.Tree?.Root, "Locked")!!.Id,
                AccessibilityActionRequest(AccessibilityAction.Select)
            ),
            "Disabled option accepted an accessibility selection"
        )
        MouseButton(id, 10.0F, 10.0F, true)
        MouseButton(id, 10.0F, 10.0F, false)
        PumpFrames(window, 9)
        Require(!host.IsOpen && host.BackgroundClicks == 0, "ComboBox outside click escaped its overlay")
        host.WidePanel = false
        host.Large = true
        host.Searchable = true
        host.Selected = "item-1201"
        host.Placement = PopoverPlacement.TopStart
        host.Rebuild()
        PumpFrames(window, 9)
        CompositeClick(window, host.Trigger!!.Handle!!)
        PumpFrames(window, 18)
        Require(
            ComboActive(semantics, "Option 1201") && (host.Search?.Handle?.IsMounted ?? false),
            "Long searchable list did not reveal its selected option"
        )
        Require(
            host.Panel!!.Handle!!
                .BorderBox
                .Y >= host.Trigger!!.Handle!!
                .BorderBox
                .Y +
                host.Trigger!!.Handle!!
                .BorderBox
                .Height,
            "ComboBox preferred upward placement did not fall back when only below fit"
        )
        window.Size = LayoutSize(window.Size.Width, float64(320) / window.UiScale)
        PumpFrames(window, 14)
        for frame in 0 ... 8 {
            PumpFrames(window, 1)
            let upward = host.Panel!!.Handle!!.BorderBox
            Require(
                upward.Y >= 7.5 &&
                    upward.Y +
                    upward.Height <= host.Trigger!!.Handle!!
                    .BorderBox
                    .Y &&
                    upward.Height < 250.0,
                "ComboBox did not keep its constrained upward bounds"
            )
        }
        Require(
            SelectorCountRole(semantics.Tree?.Root, AccessibilityRole.ListItem) < 30,
            "ComboBox realized its full long list"
        )
        CaptureIssueProof(window, "combobox-virtual")
        SendKey(id, SDLScancode.End)
        PumpFrames(window, 12)
        Require(ComboActive(semantics, "Option 1499"), "ComboBox End failed across unmounted options")
        window.Size = LayoutSize(window.Size.Width, float64(520) / window.UiScale)
        PumpFrames(window, 14)
        host.Placement = PopoverPlacement.BottomStart
        host.Rebuild()
        PumpFrames(window, 10)
        Require(
            host.Panel!!.Handle!!
                .BorderBox
                .Y >= host.Trigger!!.Handle!!
                .BorderBox
                .Y +
                host.Trigger!!.Handle!!
                .BorderBox
                .Height,
            "ComboBox did not return below after its viewport grew"
        )
        window.Size = LayoutSize(window.Size.Width, float64(320) / window.UiScale)
        PumpFrames(window, 14)
        let flipped = host.Panel!!.Handle!!.BorderBox
        Require(
            flipped.Y >= 7.5 && flipped.Y + flipped.Height <= host.Trigger!!.Handle!!.BorderBox.Y,
            "ComboBox default placement did not flip toward the larger available side"
        )
        SelectorType(window, id, "Option 0042")
        PumpFrames(window, 14)
        Require(
            SelectorCountRole(semantics.Tree?.Root, AccessibilityRole.ListItem) == 1 &&
                ComboActive(semantics, "Option 0042"),
            "Controlled search failed to update active options"
        )
        let filteredOption = FindSemantics(semantics.Tree?.Root, "Option 0042")!!
        Require(
            filteredOption.PositionInSet == 0 && filteredOption.SizeOfSet == 1,
            "Filtered ComboBox option metadata: role=" + filteredOption.Role.ToString() +
            " position=" + filteredOption.PositionInSet.ToString() + " size=" + filteredOption.SizeOfSet.ToString()
        )
        host.Query = "Option 0043"
        host.Rebuild()
        PumpFrames(window, 9)
        Require(
            FindSemantics(semantics.Tree?.Root, "Search options")!!.Value == "Option 0043" &&
                ComboActive(semantics, "Option 0043"),
            "External query failed to replace the focused search buffer"
        )
        host.Query = "Option 0042"
        host.Rebuild()
        PumpFrames(window, 9)
        SendKey(id, SDLScancode.Return)
        PumpFrames(window, 12)
        Require(host.Selected == "item-42" && !host.IsOpen && host.Commits == 2, "Search selection failed")
        host.Query = "nothing matches"
        host.Rebuild()
        PumpFrames(window, 7)
        CompositeClick(window, host.Trigger!!.Handle!!)
        PumpFrames(window, 12)
        SendKey(id, SDLScancode.Down)
        SendKey(id, SDLScancode.Return)
        PumpFrames(window, 7)
        Require(host.IsOpen && host.Commits == 2, "Empty search committed a nonexistent option")
        CaptureIssueProof(window, "combobox-empty")
        SendKey(id, SDLScancode.Escape)
        PumpFrames(window, 8)
        host.Disabled = true
        host.Rebuild()
        PumpFrames(window, 8)
        Require(!host.Trigger!!.Handle!!.Focus(), "Disabled ComboBox remained focusable")
        host.Disabled = false
        host.Query = ""
        host.Rebuild()
        PumpFrames(window, 8)
        CompositeClick(window, host.Trigger!!.Handle!!)
        PumpFrames(window, 12)
        window.Size = LayoutSize(float64(370) / window.UiScale, window.Size.Height)
        PumpFrames(window, 14)
        let panel = host.Panel!!.Handle!!.BorderBox
        Require(panel.X >= 7.5 && panel.X + panel.Width <= 362.5, "ComboBox popup escaped resized overlay bounds")
        host.Show = false
        host.Rebuild()
        PumpFrames(window, 8)
        Require(host.Before.Focus(), "Unmounting ComboBox left a focus scope behind")
    })
    Console.WriteLine(
        "PASS: native ComboBox placement, constrained scrolling, controlled/disabled/custom options, keyboard commit/cancel, focus restoration, long-list reveal, search, empty input, resize and unmount"
    )
    ComboBoxArrowCentering()
}

internal class ComboBoxArrowHost : Cell {
    private let items []ComboBoxOption = []ComboBoxOption{ComboBoxOption{Id: "a", Label: "Option"}}
    private let chevron VectorPath = VectorPath.Parse("M4 7L10 13L16 7Z", ElementRect{Width: 20, Height: 20})

    public override func Build() Blob -> Container{
        Padding: 24,
        Gap: 16,
        AlignItems: AlignItems.FlexStart,
        Cell.Mount[ComboBoxInput, ComboBox](
            "resized",
            ComboBoxInput{Items: items, SelectedId: "a", AccessibilityName: "Resized", Width: 200, ConfigureArrow: Resize}
        ),
        Cell.Mount[ComboBoxInput, ComboBox](
            "replaced",
            ComboBoxInput{Items: items, SelectedId: "a", AccessibilityName: "Replaced", Width: 200, ConfigureArrow: Replace}
        ),
    }

    private func Resize(input ComboBoxInput, arrow Blob) {
        let shape = (arrow as Shape)!!
        shape.Width = 12
        shape.Height = 12
    }

    private func Replace(input ComboBoxInput, arrow Blob) {
        Resize(input, arrow)
        (arrow as Shape)!!.Path = chevron
    }
}

func ComboBoxArrowCentering() {
    let host = ComboBoxArrowHost()
    let semantics = SearchListSemantics()
    let window = Window{Title: "ComboBox arrow", Size: LayoutSize(320, 160), Root: host, AccessibilityAdapter: semantics}
    RunNativeWindow(window, () -> {
        window.Open()
        PumpFrames(window, 10)
        let image = ThemeCapture(window)
        let scale = float64(image.Width) / float64(window.NativeWidth)
        for name in []string{"Resized", "Replaced"} {
            let box = FeedbackNode(semantics, AccessibilityRole.ComboBox, name).Bounds
            let top = int32(Math.Ceiling((box.Y + 2) * scale))
            let bottom = int32((box.Y + box.Height - 2) * scale)
            let left = int32((box.X + box.Width - 40) * scale)
            let right = int32((box.X + box.Width - 8) * scale)
            var first = -1
            var last = -1
            for y in top ... bottom {
                let fill = y * int32(image.RowBytes) + left * 4
                for x in left ... right {
                    let at = y * int32(image.RowBytes) + x * 4
                    if Math.Abs(int32(image.Pixels[at]) - int32(image.Pixels[fill])) + Math.Abs(int32(image.Pixels[at + 1]) - int32(image.Pixels[fill + 1])) +
                        Math.Abs(int32(image.Pixels[at + 2]) - int32(image.Pixels[fill + 2])) > 60 {
                        if first < 0 {
                            first = y
                        }
                        last = y
                        break
                    }
                }
            }
            let center = float64(first + last + 1) / 2.0 / scale
            Require(
                first > top && last < bottom - 1 && Math.Abs(center - (box.Y + box.Height / 2)) <= 1.0,
                "Configured ComboBox arrow is not centered in its trigger"
            )
        }
    })
    Console.WriteLine("PASS: resized and replaced ComboBox arrows stay centered")
}
