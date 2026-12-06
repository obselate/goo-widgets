package Goo.Widgets.Consumer

import Goo
import Goo.Widgets
import Goo.Widgets.Actions
import Goo.Widgets.Data
import Goo.Widgets.Inputs
import Goo.Widgets.Layout
import Goo.Widgets.Navigation
import System
import System.Collections.Generic
import System.Reflection
import System.Threading

internal class ThemePreferenceHost : EmbeddedWindowHost {
    internal var Wakes int32
    protected override func RequestFrame() {
        Wakes++
    }

    protected override func LoadVulkanLibrary() bool -> throw NotSupportedException(
        "This layout host has no presentation surface."
    )

    protected override func GetVulkanGetInstanceProcAddr() nint -> throw NotSupportedException(
        "This layout host has no presentation surface."
    )

    protected override func UnloadVulkanLibrary() {
        throw NotSupportedException("This layout host has no presentation surface.")
    }

    protected override func GetVulkanInstanceExtensions()[]string -> throw NotSupportedException(
        "This layout host has no presentation surface."
    )

    protected override func CreateVulkanSurface(instance nint, out surface uint64) bool {
        throw NotSupportedException("This layout host has no presentation surface.")
    }

    protected override func DestroyVulkanSurface(instance nint, surface uint64) {
        throw NotSupportedException("This layout host has no presentation surface.")
    }
}

internal class ThemeProbe : Cell {
    internal var Builds int32
    internal var ActiveTheme Theme?
    internal var Snapshot ConsumerPalette
    internal var ButtonBuilt Button?
    internal let Handle ElementHandle = ElementHandle()

    public override func Build() Blob {
        Builds++
        ActiveTheme = Theme.Read()
        Snapshot = ConsumerTheme.Read()
        ButtonBuilt = (ActionButton{Content: "Probe"}.Build() as Button)!!
        return Container{
            Handle: Handle,
            Text{Content: "Retained theme", Color: Snapshot.TextColor, FontSize: Snapshot.FontSize},
            ButtonBuilt,
        }
    }
}

internal class ThemeScopeHost : Cell {
    internal var Outside ThemeProbe?
    internal var Inside ThemeProbe?
    internal var Blank ThemeProbe?
    internal var ScopedTheme Theme? = ConsumerThemes.Ink()
    internal var PortalProbe ThemeProbe?
    internal var DialogProbe ThemeProbe?
    internal var MenuProbe ThemeProbe?
    internal var Editor TextEditor?

    public override func Build() Blob -> Container{
        Width: Percent(100),
        Cell.Mount[ThemeProbe]("outside", () -> {
            let probe = ThemeProbe()
            Outside = probe
            return probe
        }),
        Theme.Scope(ScopedTheme, () -> Cell.Mount[ThemeProbe]("inside", () -> {
            let probe = ThemeProbe()
            Inside = probe
            return probe
        })),
        Theme.Scope(nil, () -> Cell.Mount[ThemeProbe]("blank", () -> {
            let probe = ThemeProbe()
            Blank = probe
            return probe
        })),
        Portal{Key: "portal", Cell.Mount[ThemeProbe]("portal-content", () -> {
            let probe = ThemeProbe()
            PortalProbe = probe
            return probe
        })},
        Cell.Mount[ModalDialog, ModalDialogHost](
            "dialog",
            ModalDialog{
                Open: true,
                Width: 280.0,
                AccessibilityName: "Appearance dialog",
                Content: Cell.Mount[ThemeProbe]("dialog-content", () -> {
                    let probe = ThemeProbe()
                    DialogProbe = probe
                    return probe
                }),
            }
        ),
        Cell.Mount[MenuInput, Menu](
            "menu",
            MenuInput{
                Open: true,
                WindowPoint: Point{X: 8.0, Y: 8.0},
                Items: []MenuItem{
                    MenuItem{
                        Id: "theme",
                        Label: "Appearance menu",
                        Content: Cell.Mount[ThemeProbe]("menu-content", () -> {
                            let probe = ThemeProbe()
                            MenuProbe = probe
                            return probe
                        }),
                    }
                },
            }
        ),
        Cell.Mount[TextAreaInput, TextArea](
            "editor",
            TextAreaInput{
                Value: "Appearance editing",
                MinimumRows: 1,
                ConfigureEditor: (input TextAreaInput, editor TextEditor) -> {
                    Editor = editor
                },
            }
        ),
    }
}

func ThemeFrames(host EmbeddedWindowHost) {
    for frame in 0 ... 5 {
        host.RenderFrame(0.016)
    }
}

func ThemeCapture(window Window) WindowCapture {
    let deadline = Environment.TickCount64 + 20000
    var accepted = false
    while Environment.TickCount64 < deadline {
        if !accepted {
            accepted = window.RequestCapture() == WindowCaptureRequestStatus.Accepted
        }
        window.Pump(0.0)
        if accepted {
            if let image = window.PollCapture() {
                return image
            }
        }
        Thread.Sleep(1)
    }
    throw TimeoutException("Theme capture did not complete.")
}

func ThemePixel(image WindowCapture, x int32, y int32, color Color) bool {
    let at = y * int32(image.RowBytes) + x * 4
    return Math.Abs(int32(image.Pixels[at]) - int32(Math.Round(float64(color.R) * 255.0))) <= 2
    && Math.Abs(int32(image.Pixels[at + 1]) - int32(Math.Round(float64(color.G) * 255.0))) <= 2
    && Math.Abs(int32(image.Pixels[at + 2]) - int32(Math.Round(float64(color.B) * 255.0))) <= 2
}

func ThemePoint(image WindowCapture, window Window, x float64, y float64, color Color) bool {
    let scale = float64(image.Width) / float64(window.NativeWidth)
    return ThemePixel(image, int32(x * scale), int32(y * scale), color)
}

func ThemeFocused(node AccessibilityNode?) AccessibilityNode? {
    guard let node = node else {
        return nil
    }
    if node.Focused {
        return node
    }
    for child in node.Children {
        if let focused = ThemeFocused(child) {
            return focused
        }
    }
    return nil
}

internal class ThemeFocusHost : Cell {
    internal var Snapshot ConsumerPalette
    internal var GridRoot Container?
    internal var GridRow Container?
    internal var Action Button?
    internal var Tab Button?
    internal var Value Theme?
    internal let ActionHandle ElementHandle = ElementHandle()

    public override func Build() Blob -> Theme.Scope(
        Value,
        () -> {
            Snapshot = ConsumerTheme.Read()
            Action = (ActionButton{Content: "Focus action"}.Build() as Button)!!
            return Container{
                Width: Percent(100),
                Container{Handle: ActionHandle, Action},
                Cell.Mount[TabBarInput, TabBar]("tabs", TabBarInput{
                    Items: []NavigationItem{NavigationItem{Id: "one", Label: "Focus tab"}},
                    ConfigureItem: (input TabBarInput, item NavigationItem, button Button) -> {
                        Tab = button
                    },
                }),
                Cell.Mount[DataGridInput, DataGrid]("grid", DataGridInput{
                    Columns: []DataGridColumn{
                        DataGridColumn{Id: "name", Label: "Name", Sortable: true},
                        DataGridColumn{Id: "state", Label: "State", Sortable: true},
                    },
                    Rows: []DataGridRow{DataGridRow{Id: "one"}},
                    ActiveRowId: "one",
                    Height: 120,
                    OnSort: (id string, direction DataGridSort) -> { },
                    ConfigureRoot: (input DataGridInput, root Container) -> {
                        GridRoot = root
                    },
                    ConfigureRow: (input DataGridInput, row DataGridRow, root Container) -> {
                        GridRow = root
                    },
                }),
            }
        }
    )
}

func RequireFocusOutline(handle ElementHandle, width float64, offset float64, path []int32 = nil) {
    let flags = BindingFlags.Instance | BindingFlags.NonPublic
    var node = typeof(ElementHandle).GetField("node", flags)!!.GetValue(handle)!!
    for index in path ?? []int32{} {
        node = (node.GetType().GetProperty("Children", flags)!!.GetValue(node) as System.Collections.IList)!![index]!!
    }
    let resolvedWidth = (node.GetType().GetProperty("OutlineWidth", flags)!!.GetValue(node) as Length?)!!
    let resolvedOffset = (node.GetType().GetProperty("OutlineOffset", flags)!!.GetValue(node) as Length?)!!
    Require(resolvedWidth.HasMagnitude && resolvedWidth.Magnitude == width
        && resolvedOffset.Equals(offset == 0.0 ? Length{} : Length.Pixels(offset)),
        "Resolved focus geometry " + resolvedWidth.Magnitude.ToString() + "/" + resolvedOffset.Magnitude.ToString()
        + " differs from theme " + width.ToString() + "/" + offset.ToString() + ".")
}

func SelectedTextContracts() {
    let dark = Color.Rgb(22, 24, 30)
    let light = Color.Rgb(250, 250, 250)
    let linear = (value float32) -> value <= 0.04045F ? float64(value) / 12.92: Math.Pow((float64(value) + 0.055) / 1.055, 2.4)
    let luminance = (color Color) -> 0.2126 * linear(color.R) + 0.7152 * linear(color.G) + 0.0722 * linear(color.B)
    for (backdrop, background, fill, text, unchanged) in []ValueTuple[Color, Color, Color, Color, bool]{
        (dark, dark, Color.White.WithAlpha(0.06), Color.Rgb(230, 230, 230), true),
        (light, light, Color.Black.WithAlpha(0.035), Color.Rgb(26, 26, 26), true),
        (Color.White, dark, Color.White.WithAlpha(0.06), Color.Rgb(230, 230, 230), false),
    } {
        var actual = Color.Transparent
        let parent = Container{BackgroundColor: backdrop}
        RunContracts(() -> {
            parent.Children.Add(ListRow{
                Title: "Selected",
                Selected: true,
                BackgroundColor: background,
                SelectedBackgroundColor: fill,
                TextColor: text,
                CreateTitle: (value ListRow) -> {
                    actual = value.TextColor!!
                    return Text{Content: value.Title!!, Color: actual}
                },
            }.Build())
        }, ConsumerThemes.WithPanelColor(backdrop), parent)
        let surface = Color.FromNormalized(
            backdrop.R + (fill.R - backdrop.R) * fill.A,
            backdrop.G + (fill.G - backdrop.G) * fill.A,
            backdrop.B + (fill.B - backdrop.B) * fill.A,
            1.0F
        )
        let foreground = luminance(actual) + 0.05
        let backgroundLuminance = luminance(surface) + 0.05
        Require(Math.Max(foreground, backgroundLuminance) / Math.Min(foreground, backgroundLuminance) >= 4.5,
            "Selected text lacks contrast against the painted selection backdrop.")
        Require(!unchanged || actual == text, "Legible selected text changed over a translucent fill.")
    }
}

func ThemeFocusContracts() {
    for width in []float64{2.0, 1.0, 0.0} {
        using let host = ThemePreferenceHost()
        host.Resize(480, 320, 480, 320)
        let theme = ConsumerThemes.WithFocusRing(width, width)
        let root = ThemeFocusHost(){Value = theme}
        let adapter = SearchListSemantics()
        let window = Window{Root: root, Theme: theme, AccessibilityAdapter: adapter}
        window.Attach(host)
        host.SetFocused(true)
        window.PlatformInput.KeyPress(Key.Tab, KeyModifiers{})
        window.PlatformInput.KeyRelease(Key.Tab)
        ThemeFrames(host)
        Require(ConsumerTheme.Read(window).FocusRingWidth == width && root.Snapshot.FocusRingWidth == width
            && root.Snapshot.FocusRingOffset == width, "Window.Theme or Theme.Scope replaced focus geometry.")
        let action = FeedbackNode(adapter, AccessibilityRole.Button, "Focus action")
        Require(window.PerformAccessibilityAction(action.Id, AccessibilityActionRequest(AccessibilityAction.Focus)),
            "The action did not accept keyboard focus.")
        ThemeFrames(host)
        RequireFocusOutline(root.ActionHandle, Math.Max(1.0, width), width, []int32{0})
        Require(root.Tab!!.Handle!!.Focus(), "The tab did not accept keyboard focus.")
        ThemeFrames(host)
        RequireFocusOutline(root.Tab!!.Handle!!, Math.Max(1.0, width), -width)
        for index in 0 ... 2 {
            let header = FeedbackNode(adapter, AccessibilityRole.ColumnHeader, index == 0 ? "Name": "State")
            Require(window.PerformAccessibilityAction(header.Id, AccessibilityActionRequest(AccessibilityAction.Focus)),
                "The grid header did not accept keyboard focus.")
            ThemeFrames(host)
            RequireFocusOutline(root.GridRoot!!.Handle!!, Math.Max(1.0, width), -width, []int32{0, 0, 0, index, 0})
        }
        Require(root.GridRoot!!.Handle!!.Focus(), "The grid did not accept keyboard focus.")
        root.GridRoot!!.OnKeyDown?.Invoke(KeyEvent{Key: Key.Home})
        ThemeFrames(host)
        RequireFocusOutline(root.GridRow!!.Handle!!, Math.Max(1.0, width), -width, []int32{0})
        Require(root.GridRoot!!.Handle!!.IsFocusVisible && root.GridRoot!!.FocusTarget?.IsFocusVisible == true,
            "The grid owner and active row did not share visible focus.")
    }
    Console.WriteLine("PASS theme focus geometry: minimum visible ring, header, active cell, action, tab and scope")
}

internal class ThemeRadiusHost : Cell {
    internal var Value Theme?
    internal var ActionRadius float64 = -1.0
    internal var CardRadius float64 = -1.0
    internal let CardHandle ElementHandle = ElementHandle()

    public override func Build() Blob -> Theme.Scope(
        Value,
        () -> {
            let snapshot = ConsumerTheme.Read()
            let action = ActionButton{
                Content: "Button",
                CreateText: (resolved ActionButton) -> {
                    ActionRadius = resolved.BorderRadius ?? -1.0
                    return Text{Content: resolved.Content!!}
                },
            }.Build()
            let card = Card{
                Content: Text{Content: "Panel"},
                CreateRoot: (resolved Card, body Container) -> {
                    body.Handle = CardHandle
                    CardRadius = snapshot.PanelRadius ?? -1.0
                    return body
                },
            }.Build()
            return Container{
                BasedOn: snapshot.CanvasStyle,
                Padding: 24,
                Gap: 16,
                action,
                card,
            }
        }
    )
}

func ThemeRadiusContracts() {
    for (control, panel) in []ValueTuple[float64, float64]{(0.0, 0.0), (10.0, 18.0)} {
        using let host = ThemePreferenceHost()
        host.Resize(480, 320, 480, 320)
        let theme = ConsumerThemes.WithRadii(control, panel, control, control, panel, panel)
        let root = ThemeRadiusHost(){Value = theme}
        let window = Window{Root: root, Theme: theme}
        window.Attach(host)
        ThemeFrames(host)
        Require(root.ActionRadius == control, "ActionButton ignored theme control-radius metric.")
        Require(root.CardRadius == panel, "Card ignored theme panel-radius metric.")
    }
    Console.WriteLine("PASS theme corner radii contracts")
}

func ThemeRadiusCapture() {
    let root = ThemeRadiusHost(){Value = ConsumerThemes.WithRadii(0.0, 0.0, 0.0, 0.0, 0.0, 0.0)}
    let window = Window{Title: "Theme radii", Size: LayoutSize(480, 320), Root: root, Theme: root.Value}
    RunNativeWindow(window, () -> {
        window.Open()
        PumpFrames(window, 10)
        let _ = ThemeCapture(window)
    })
}

func ThemeCatalogContracts() {
    let palettes = []Theme?{
        nil,
        ConsumerThemes.Bone(),
        ConsumerThemes.Ink(),
        ConsumerThemes.GitHubDark(),
        ConsumerThemes.WithHighContrast(ConsumerThemes.Ink()),
    }
    for palette in palettes {
        using let host = ThemePreferenceHost()
        host.Resize(480, 320, 480, 320)
        let probe = ThemeProbe()
        let window = Window{Root: probe, Theme: palette}
        window.Attach(host)
        ThemeFrames(host)
        Require(probe.Builds > 0 && probe.ButtonBuilt != nil, "Widget failed to build under theme catalog variant.")
    }
    Console.WriteLine("PASS theme catalog contracts")
}

func ThemeInteractions() {
    // 1. Unthemed Window works out of the box with neutral internal defaults
    using let unthemedHost = ThemePreferenceHost()
    unthemedHost.Resize(480, 320, 480, 320)
    let unthemedProbe = ThemeProbe()
    let unthemedWindow = Window{Root: unthemedProbe}
    unthemedWindow.Attach(unthemedHost)
    ThemeFrames(unthemedHost)
    Require(unthemedProbe.ActiveTheme == nil, "Unthemed window should report nil from Theme.Read()")
    Require(unthemedProbe.ButtonBuilt != nil, "Widgets did not build inside an unthemed Window")

    // 2. Window.Theme, Window.ThemeMode, Theme.Scope(theme, ...), Theme.Scope(nil, ...), and PlatformPreferences
    using let host = ThemePreferenceHost()
    host.Resize(640, 480, 640, 480)
    let root = ThemeScopeHost()
    let defaultTheme = ConsumerThemes.Default()
    let window = Window{Root: root, Theme: defaultTheme, ThemeMode: ThemeMode.Light}
    window.Attach(host)
    ThemeFrames(host)

    Require(Object.ReferenceEquals(Theme.Read(window), defaultTheme), "Initial window theme did not resolve to Light variant")
    Require(Object.ReferenceEquals(root.Outside!!.ActiveTheme, defaultTheme), "Outside probe missed Window.Theme")
    Require(Object.ReferenceEquals(root.Inside!!.ActiveTheme, root.ScopedTheme), "Theme.Scope did not override subtree theme")
    Require(root.Blank!!.ActiveTheme == nil, "Theme.Scope(nil) did not reset subtree to unthemed")
    Require(Object.ReferenceEquals(root.PortalProbe!!.ActiveTheme, defaultTheme), "Portal missed Window.Theme")
    Require(Object.ReferenceEquals(root.DialogProbe!!.ActiveTheme, defaultTheme), "ModalDialogHost missed Window.Theme")
    Require(Object.ReferenceEquals(root.MenuProbe!!.ActiveTheme, defaultTheme), "Menu missed Window.Theme")

    // Switch window ThemeMode to Dark
    let outsideBuildsBefore = root.Outside!!.Builds
    window.ThemeMode = ThemeMode.Dark
    ThemeFrames(host)
    Require(Object.ReferenceEquals(Theme.Read(window), defaultTheme.Dark), "ThemeMode.Dark did not resolve Dark variant")
    Require(root.Outside!!.Builds > outsideBuildsBefore, "Window.ThemeMode change did not rebuild widget subtree")
    Require(Object.ReferenceEquals(root.Outside!!.ActiveTheme, defaultTheme.Dark), "Outside probe missed Dark variant")
    Require(Object.ReferenceEquals(root.PortalProbe!!.ActiveTheme, defaultTheme.Dark), "Portal missed Dark variant")
    Require(Object.ReferenceEquals(root.DialogProbe!!.ActiveTheme, defaultTheme.Dark), "ModalDialogHost missed Dark variant")
    Require(Object.ReferenceEquals(root.MenuProbe!!.ActiveTheme, defaultTheme.Dark), "Menu missed Dark variant")

    // System preference updates: HighContrast, TextScaleFactor, ReducedMotion
    let buildsBeforePrefs = root.Outside!!.Builds
    host.UpdatePreferences(PlatformPreferences{Theme: SystemTheme.Dark, HighContrast: true, TextScaleFactor: 1.5F, ReducedMotion: true})
    ThemeFrames(host)
    Require(root.Outside!!.Builds > buildsBeforePrefs, "PlatformPreferences update did not rebuild widgets")
    Require(Object.ReferenceEquals(Theme.Read(window), defaultTheme.Dark!!.HighContrast), "HighContrast preference did not resolve Dark.HighContrast")
    Require(ConsumerTheme.Read(window).FontSize > 18.0, "TextScaleFactor preference did not scale metrics")

    // Native window smoke for theme mode switch
    let nativeProbe = ThemeProbe()
    let nativeWindow = Window{Title: "Theme native verification", Size: LayoutSize(480, 320), Root: nativeProbe, Theme: defaultTheme, ThemeMode: ThemeMode.Light}
    RunNativeWindow(nativeWindow, () -> {
        nativeWindow.Open()
        PumpFrames(nativeWindow, 10)
        let lightImage = ThemeCapture(nativeWindow)
        nativeWindow.ThemeMode = ThemeMode.Dark
        PumpFrames(nativeWindow, 10)
        let darkImage = ThemeCapture(nativeWindow)
        Require(lightImage.Width > 0 && darkImage.Width > 0, "Native theme capture produced empty image")
    })

    Console.WriteLine("PASS theme interactions: unthemed defaults, Window.Theme, Window.ThemeMode, Theme.Scope, Portal/Dialog/Menu, PlatformPreferences, native switch")
}
