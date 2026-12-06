package Goo.Widgets.Consumer

import Goo
import Goo.Widgets
import Goo.Widgets.Gallery
import Goo.Widgets.Icons
import Goo.Widgets.Inputs
import Goo.Widgets.Actions
import Goo.Widgets.Navigation
import Hexa.NET.SDL3
import System
import System.Globalization

internal class FieldHost : Cell {
    internal var Number float64 = 4
    internal var LastCommit float64 = -1
    internal var Commits int32
    internal var Text string = "secret"
    internal var TextCommit string?
    internal var Disabled bool
    internal var ReadOnly bool
    internal var CopyRequests int32
    internal var Reject bool
    internal var Entry TextEntry?
    internal var PasswordEntry TextEntry?
    internal let NumberHandle ElementHandle = ElementHandle()
    internal let PasswordHandle ElementHandle = ElementHandle()

    public override func Build() Blob -> Container{
        Width: Percent(100),
        Padding: 20,
        FlexDirection: FlexDirection.Column,
        Gap: 20,
        Cell.Mount[NumberInputInput, NumberInput](
            "number",
            NumberInputInput{
                Label: "Quantity",
                Description: "Between zero and twenty",
                Value: Number,
                Minimum: 0,
                Maximum: 20,
                Step: 0.5,
                Disabled: Disabled,
                ReadOnly: ReadOnly,
                Width: Percent(100),
                OnChange: value -> {
                    if !Reject {
                        Number = value
                    }
                    Rebuild()
                },
                OnCommit: value -> {
                    LastCommit = value
                    Commits++
                },
                ConfigureEntry: (input, entry) -> {
                    Entry = entry
                    entry.Handle = NumberHandle
                    entry.KeyBindings = []KeyBinding{
                        KeyBinding{Key: Key.C, Modifiers: KeyModifiers{Ctrl: true}, OnPress: () -> CopyRequests++}
                    }
                    }}
        ),
        TextField{
            Label: "Password",
            Value: Text,
            Controlled: true,
            Clearable: true,
            Password: true,
            RevealButton: true,
            MaxLength: 4,
            Disabled: Disabled,
            ReadOnly: ReadOnly,
            Width: Percent(100),
            OnChange: value -> {
                Text = value
                Rebuild()
            },
            OnCommit: value -> TextCommit = value,
            ConfigureEntry: (input, prepared TextEntry) -> {
                prepared.Handle = PasswordHandle
                prepared.Value = input.Value ?? ""
                prepared.Controlled = input.Controlled
                prepared.Password = input.Password
                prepared.OnChange = input.OnChange
                prepared.OnSubmit = input.OnSubmit
                prepared.KeyBindings = []KeyBinding{
                        KeyBinding{Key: Key.C, Modifiers: KeyModifiers{Ctrl: true}, OnPress: () -> CopyRequests++}
                    }
                prepared.Height = 36
                prepared.Width = Percent(100)
                PasswordEntry = prepared
            }}.Build(),
        TextField{AccessibilityName: "Other"}.Build(),
    }
}

internal class FieldCallbackHost : Cell {
    internal var Value string = "initial"
    internal var MenuOpen bool

    public override func Build() Blob -> Container{
        Width: Percent(100),
        FlexDirection: FlexDirection.Column,
        Text{Content: Value, Accessibility: Accessibility{Role: AccessibilityRole.Text, Name: Value}},
        TextField{
            AccessibilityName: "Callback field",
            OnChange: value -> Value = "change:" + value,
            OnSubmit: value -> Value = "submit:" + value,
        }.Build(),
        Cell.Mount[TextAreaInput, TextArea]("callback-area", TextAreaInput{
            AccessibilityName: "Callback area",
            OnChange: value -> Value = "area:" + value,
        }),
        Cell.Mount[NumberInputInput, NumberInput]("callback-number", NumberInputInput{
            AccessibilityName: "Callback number",
            OnChange: value -> Value = "number:" + value.ToString(CultureInfo.InvariantCulture),
        }),
        TextField{
            AccessibilityName: "Slot field",
            ConfigureRoot: (input, label, entry, issue, prepared Container) -> {
                    prepared.FlexDirection = FlexDirection.Column
                    prepared.Children.Add(Button{
                    Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Slot button"},
                    OnClick: () -> Value = "slot",
                    Text{Content: "Update from slot"},
                })
                },
        }.Build(),
        Cell.Mount[MenuButtonInput, MenuButton]("callback-menu", MenuButtonInput{
            Button: ActionButton{Content: "Callback menu"},
            Items: []MenuItem{
                MenuItem{Id: "callback-item", Label: "Callback menu item"},
                MenuItem{Id: "owned-item", Label: "Owned callback menu item", OnClick: () -> Value = "menu-item"},
            },
            Open: MenuOpen,
            OnOpenChange: value -> MenuOpen = value,
            OnClick: id -> Value = "menu:" + id,
            CreateMenu: (input, menu) -> menu with{DismissOnActivate = false},
        }),
        Button{
            Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Callback button"},
            OnClick: () -> Value = "button",
            Text{Content: "Update from parent"},
        },
    }
}

func FieldCallbackOwnership() {
    let host = FieldCallbackHost()
    let semantics = SearchListSemantics()
    let window = Window{Root: ApplicationRoot(host), Size: LayoutSize(500, 500), AccessibilityAdapter: semantics}
    RunNativeWindow(window, () -> {
        window.Open()
        PumpFrames(window, 10)
        let id = OnlyNativeWindow()
        Require(FindSemantics(semantics.Tree?.Root, "initial") != nil, "Parent Text was not exposed")
        let field = FindSemantics(semantics.Tree?.Root, "Callback field")!!
        Require(window.PerformAccessibilityAction(field.Id, AccessibilityActionRequest(AccessibilityAction.Focus)), "Callback field did not focus")
        SelectorType(window, id, "changed")
        PumpFrames(window, 5)
        Require(host.Value == "change:changed", "TextField OnChange did not change parent state")
        let changed = FindSemantics(semantics.Tree?.Root, host.Value) != nil
        Console.WriteLine((changed ? "PASS: " : "FAIL: ") + "TextField OnChange rebuilds parent Text without Rebuild")
        SendKey(id, SDLScancode.Return)
        PumpFrames(window, 5)
        Require(host.Value == "submit:changed", "TextField OnSubmit did not change parent state")
        let submitted = FindSemantics(semantics.Tree?.Root, host.Value) != nil
        Console.WriteLine((submitted ? "PASS: " : "FAIL: ") + "TextField OnSubmit rebuilds parent Text without Rebuild")
        let area = FindSemantics(semantics.Tree?.Root, "Callback area")!!
        Require(window.PerformAccessibilityAction(area.Id, AccessibilityActionRequest(AccessibilityAction.Focus)), "Callback area did not focus")
        SelectorType(window, id, "changed")
        PumpFrames(window, 5)
        Require(host.Value == "area:changed", "TextArea OnChange did not change parent state")
        let areaChanged = FindSemantics(semantics.Tree?.Root, host.Value) != nil
        Console.WriteLine((areaChanged ? "PASS: " : "FAIL: ") + "TextArea OnChange rebuilds parent Text without Rebuild")
        let number = FindSemantics(semantics.Tree?.Root, "Callback number")!!
        Require(window.PerformAccessibilityAction(number.Id, AccessibilityActionRequest(AccessibilityAction.Focus)), "Callback number did not focus")
        SendKey(id, SDLScancode.Up)
        PumpFrames(window, 5)
        Require(host.Value == "number:1", "NumberInput OnChange did not change parent state")
        let numberChanged = FindSemantics(semantics.Tree?.Root, host.Value) != nil
        Console.WriteLine((numberChanged ? "PASS: " : "FAIL: ") + "NumberInput OnChange rebuilds parent Text without Rebuild")
        FeedbackClick(window, FindSemantics(semantics.Tree?.Root, "Slot button")!!.Bounds)
        PumpFrames(window, 5)
        Require(host.Value == "slot", "Slot Button OnClick did not change parent state")
        let slotChanged = FindSemantics(semantics.Tree?.Root, "slot") != nil
        Console.WriteLine((slotChanged ? "PASS: " : "FAIL: ") + "Button OnClick added by TextField.ConfigureRoot rebuilds parent Text without Rebuild")
        FeedbackClick(window, FindSemantics(semantics.Tree?.Root, "Callback menu")!!.Bounds)
        PumpFrames(window, 5)
        Require(host.MenuOpen, "MenuButton OnOpenChange did not change parent state")
        FeedbackClick(window, FindSemantics(semantics.Tree?.Root, "Callback menu item")!!.Bounds)
        PumpFrames(window, 5)
        Require(host.Value == "menu:callback-item", "MenuButton OnClick did not change parent state")
        let menuChanged = FindSemantics(semantics.Tree?.Root, host.Value) != nil
        Console.WriteLine((menuChanged ? "PASS: " : "FAIL: ") + "MenuButton pass-through OnClick rebuilds parent Text without Rebuild")
        Require(menuChanged && host.MenuOpen, "MenuButton pass-through OnClick did not rebuild parent Text while the menu stayed open")
        FeedbackClick(window, FindSemantics(semantics.Tree?.Root, "Owned callback menu item")!!.Bounds)
        PumpFrames(window, 5)
        Require(host.Value == "menu-item" && FindSemantics(semantics.Tree?.Root, host.Value) != nil && host.MenuOpen,
            "MenuItem OnClick did not rebuild parent Text while the menu stayed open")
        Console.WriteLine("PASS: MenuItem pass-through OnClick rebuilds parent Text without Rebuild")
        SendKey(id, SDLScancode.Escape)
        PumpFrames(window, 5)
        Require(!host.MenuOpen, "Callback menu did not close on Escape")
        FeedbackClick(window, FindSemantics(semantics.Tree?.Root, "Callback button")!!.Bounds)
        PumpFrames(window, 5)
        Require(host.Value == "button" && FindSemantics(semantics.Tree?.Root, "button") != nil, "Button OnClick did not rebuild parent Text")
        Console.WriteLine("PASS: Button OnClick rebuilds parent Text without Rebuild")
        Require(changed && submitted && areaChanged && numberChanged && slotChanged && menuChanged, "Field callbacks did not rebuild their parent Cell")
    })
}

func FieldInteractions() {
    FieldCallbackOwnership()
    let host = FieldHost()
    let semantics = SearchListSemantics()
    let root = ApplicationRoot(host)
    let window = Window{Root: root, Size: LayoutSize(500, 400), AccessibilityAdapter: semantics, Title: "Field contracts"}
    RunNativeWindow(window, () -> {
        window.Open()
        PumpFrames(window, 10)
        let id = OnlyNativeWindow()
        Require(host.PasswordHandle.Focus(), "Password did not focus before Tab")
        SendKey(id, SDLScancode.Tab)
        PumpFrames(window, 5)
        Require(OverlayFocus(semantics, "Other"), "Tab from password stopped before the next text field")
        Console.WriteLine("PASS: password Tab skips clear and reveal buttons")
        Require(host.NumberHandle.Focus(), "Number input did not focus")
        SendKey(id, SDLScancode.Up)
        PumpFrames(window, 5)
        Require(host.Number == 4.5, "Arrow Up did not use the fractional step")
        SendKey(id, SDLScancode.Down)
        SendKey(id, SDLScancode.Pageup)
        PumpFrames(window, 5)
        Require(host.Number == 9, "Page Up did not default to ten steps")
        SendKey(id, SDLScancode.Pagedown)
        PumpFrames(window, 5)
        Require(host.Number == 4, "Page Down did not reverse the page step")
        host.Reject = true
        host.Rebuild()
        PumpFrames(window, 3)
        SendKey(id, SDLScancode.Up)
        PumpFrames(window, 5)
        Require(host.Number == 4 && host.Entry!!.Value == "4", "Number input retained a rejected controlled value")
        host.Reject = false
        host.Rebuild()
        PumpFrames(window, 3)
        SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl)
        SelectorType(window, id, "99")
        Require(host.Number == 4, "Draft committed before Enter or blur")
        SendKey(id, SDLScancode.Return)
        PumpFrames(window, 5)
        Require(
            host.Number == 20 && host.LastCommit == 20 && host.Commits == 1,
            "Enter did not clamp and commit the draft: value=" + host.Number.ToString()
            + " commit=" + host.LastCommit.ToString() + " count=" + host.Commits.ToString()
            + " draft=" + host.Entry!!.Value
        )
        SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl)
        SelectorType(window, id, "-5")
        Require(host.PasswordHandle.Focus(), "Password did not focus")
        PumpFrames(window, 5)
        Require(
            host.Number == 0 && host.LastCommit == 0 && host.Commits == 2,
            "Blur did not clamp and commit the draft"
        )
        let number = FindSemantics(semantics.Tree?.Root, "Quantity")!!
        Require(
            number.Role == AccessibilityRole.SpinButton && number.ValueMinimum == 0
            && number.ValueMaximum == 20 && number.Relationships.LabelledBy.Count == 1
            && number.Relationships.DescribedBy.Count == 1,
            "Number field lost range or form relationships"
        )
        let increase = FindSemantics(semantics.Tree?.Root, "Increase")!!
        Require(
            window.PerformAccessibilityAction(increase.Id, AccessibilityActionRequest(AccessibilityAction.Activate)),
            "Spin button did not activate"
        )
        PumpFrames(window, 5)
        Require(host.Number == 0.5, "Spin button did not step")
        host.PasswordHandle.Focus()
        FeedbackClick(window, FeedbackNode(semantics, AccessibilityRole.Text, "Quantity").Bounds)
        SendKey(id, SDLScancode.Up)
        PumpFrames(window, 5)
        Require(host.Number == 1, "Form label did not focus the custom entry handle")
        Require(host.PasswordEntry!!.Password, "Password field did not start masked")
        let reveal = FindSemantics(semantics.Tree?.Root, "Show password")!!
        Require(
            window.PerformAccessibilityAction(reveal.Id, AccessibilityActionRequest(AccessibilityAction.Activate)),
            "Reveal button did not activate"
        )
        PumpFrames(window, 5)
        Require(
            !host.PasswordEntry!!.Password && FindSemantics(semantics.Tree?.Root, "Hide password") != nil,
            "Reveal did not expose text and keep its named toggle"
        )
        let hide = FindSemantics(semantics.Tree?.Root, "Hide password")!!
        window.PerformAccessibilityAction(hide.Id, AccessibilityActionRequest(AccessibilityAction.Activate))
        PumpFrames(window, 5)
        Require(host.PasswordEntry!!.Password, "Hide did not restore masking")
        Require(host.Text == "secret", "Soft count limit discarded input")
        host.PasswordHandle.Focus()
        SendKey(id, SDLScancode.Return)
        PumpFrames(window, 4)
        Require(host.TextCommit == "secret", "TextField did not commit on Enter")
        host.TextCommit = nil
        host.NumberHandle.Focus()
        PumpFrames(window, 4)
        Require(host.TextCommit == "secret", "TextField did not commit on blur")
        for width in[]int32{320, 700, 2560} {
            window.UiScale = 1.5F
            window.Size = LayoutSize(float64(width) / window.UiScale, window.Size.Height)
            PumpFrames(window, 5)
            for handle in[]ElementHandle{host.NumberHandle, host.PasswordHandle} {
                let bounds = handle.BorderBox
                Require(
                    bounds.X >= 0 && bounds.Width > 0
                    && bounds.X + bounds.Width <= float64(width) / 1.5 + 1,
                    "Field content did not fit the scaled viewport"
                )
            }
        }
        window.UiScale = 1
        window.Size = LayoutSize(float64(500) / window.UiScale, window.Size.Height)
        PumpFrames(window, 5)
        let clear = FindSemantics(semantics.Tree?.Root, "Clear Password")!!
        window.PerformAccessibilityAction(clear.Id, AccessibilityActionRequest(AccessibilityAction.Activate))
        PumpFrames(window, 5)
        Require(
            host.Text == "" && host.PasswordEntry!!.Value == ""
            && FindSemantics(semantics.Tree?.Root, "Clear Password") == nil,
            "Clear did not update controlled text"
        )
        let numeric = FindSemantics(semantics.Tree?.Root, "Quantity")!!
        Require(
            !window.PerformAccessibilityAction(numeric.Id, AccessibilityActionRequest.SetValue("invalid")),
            "Invalid accessibility input was accepted"
        )
        PumpFrames(window, 5)
        Require(
            host.Entry!!.Value == "invalid" && host.Entry!!.Accessibility!!.Invalid == true,
            "Invalid accessibility draft was discarded"
        )
        Require(
            window.PerformAccessibilityAction(numeric.Id, AccessibilityActionRequest.SetValue("2")),
            "Valid accessibility input was rejected"
        )
        PumpFrames(window, 5)
        Require(host.Number == 2, "Accessibility input did not commit")
        host.Text = "Read only"
        host.ReadOnly = true
        host.Rebuild()
        PumpFrames(window, 5)
        Require(FindSemantics(semantics.Tree?.Root, "Clear Password") == nil, "Read-only field exposed a clear button")
        Require(host.NumberHandle.Focus(), "Read-only number did not focus")
        SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl)
        SelectorKey(id, SDLScancode.C, SDLKeymod.Ctrl)
        PumpFrames(window, 4)
        Require(host.CopyRequests == 1 && window.Focus.Selection!!.Active.Offset
            - window.Focus.Selection!!.Anchor.Offset == 1, "Read-only number lost selection or copy routing")
        SelectorType(window, id, "8")
        SendKey(id, SDLScancode.Up)
        SendKey(id, SDLScancode.Pageup)
        PumpFrames(window, 5)
        Require(host.Number == 2 && host.Entry!!.Value == "2", "Read-only number accepted editing or stepping")
        Require(host.Entry!!.Accessibility!!.ReadOnly == true, "Number did not expose read-only state")
        Require(
            !window.PerformAccessibilityAction(numeric.Id, AccessibilityActionRequest.SetValue("7"))
            && !window.PerformAccessibilityAction(numeric.Id, AccessibilityActionRequest(AccessibilityAction.Increment)),
            "Read-only number accepted an accessibility edit"
        )
        Require(host.PasswordHandle.Focus(), "Read-only text did not focus")
        SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl)
        SelectorKey(id, SDLScancode.C, SDLKeymod.Ctrl)
        SelectorType(window, id, "changed")
        SendKey(id, SDLScancode.Backspace)
        PumpFrames(window, 5)
        Require(host.Text == "Read only", "Read-only text accepted editing")
        Require(host.PasswordEntry!!.Accessibility!!.ReadOnly == true, "Text did not expose read-only state")
        Require(host.CopyRequests == 2, "Read-only text did not route copy")
        Console.WriteLine("PASS: read-only number and text retain focus and selection and reject editing and stepping")
        host.ReadOnly = false
        host.Disabled = true
        host.Rebuild()
        PumpFrames(window, 5)
        Require(!host.NumberHandle.Focus(), "Disabled NumberInput accepted focus")
        Require(FindSemantics(semantics.Tree?.Root, "Clear Password") == nil, "Disabled field exposed a clear button")
    })
    FieldCultureContract()
    AddonFramePixels()
    FieldGalleryProof()
    Console.WriteLine("PASS: field keys, draft commits, clamp, controlled edits, clear, reveal and form semantics")
}

func FieldCultureContract() {
    let previous = CultureInfo.CurrentCulture
    CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("de-DE")
    let host = FieldHost()
    let root = ApplicationRoot(host)
    let window = Window{Root: root, Size: LayoutSize(500, 400)}
    try {
        RunNativeWindow(window, () -> {
            window.Open()
            PumpFrames(window, 8)
            host.NumberHandle.Focus()
            let id = OnlyNativeWindow()
            SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl)
            SelectorType(window, id, "2,5")
            SendKey(id, SDLScancode.Return)
            PumpFrames(window, 5)
            Require(host.Number == 2.5 && host.Entry!!.Value == "2,5", "Number input ignored the current culture")
            SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl)
            SelectorType(window, id, "invalid")
            SendKey(id, SDLScancode.Return)
            PumpFrames(window, 5)
            Require(
                host.Number == 2.5 && host.Entry!!.Value == "invalid" && host.Entry!!.Accessibility!!.Invalid == true,
                "Invalid numeric draft was committed or discarded"
            )
        })
    } finally {
        CultureInfo.CurrentCulture = previous
    }
}

func FieldGalleryProof() {
    for mode in[]ThemeMode{ThemeMode.Light, ThemeMode.Dark} {
        for title in[]string{"Text field", "Number input", "Form field"} {
            let registry = CreateRegistry()
            let gallery = Gallery(registry, registry.IndexOf(title))
            let semantics = SearchListSemantics{}
            let window = Window{Root: gallery, Size: LayoutSize(1100, 800), Title: title, AccessibilityAdapter: semantics}
            gallery.AttachWindow(window)
            window.ThemeMode = mode
            RunNativeWindow(window, () -> {
                window.Open()
                PumpFrames(window, 15)
                if title == "Text field" && mode == ThemeMode.Light {
                    VerifyEditorKeys(window, semantics, "Email address", false)
                }
                CaptureIssueProof(
                    window,
                    "gallery-" + title.ToLowerInvariant().Replace(" ", "-")
                    + "-" + mode.ToString().ToLowerInvariant()
                )
            })
        }
    }
}

func VerifyEditorKeys(window Window, semantics SearchListSemantics, name string, multiline bool) {
    let role = multiline ? AccessibilityRole.TextEditor: AccessibilityRole.TextInput
    let editor = FeedbackNode(semantics, role, name)
    Require(window.PerformAccessibilityAction(editor.Id, AccessibilityActionRequest(AccessibilityAction.Focus)), "Editor did not focus: " + name)
    let id = OnlyNativeWindow()
    SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl)
    SelectorType(window, id, "keyboard")
    SendKey(id, SDLScancode.Backspace)
    PumpFrames(window, 4)
    Require(window.Focus.Editor?.Text == "keyboar", "Editor typing or Backspace failed: " + name)
    SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl)
    SelectorKey(id, SDLScancode.C, SDLKeymod.Ctrl)
    PumpFrames(window, 4)
    Require(window.Clipboard.ReadText().Text == "keyboar", "Editor copy failed: " + name)
    SendKey(id, SDLScancode.End)
    SelectorKey(id, SDLScancode.V, SDLKeymod.Ctrl)
    PumpFrames(window, 4)
    Require(window.Focus.Editor?.Text == "keyboarkeyboar", "Editor paste failed: " + name)
    if multiline { SelectorKey(id, SDLScancode.A, SDLKeymod.Ctrl) }
    SendKey(id, SDLScancode.Tab)
    PumpFrames(window, 4)
    if multiline {
        Require(window.Focus.Editor?.Text != "keyboarkeyboar", "Editor Tab did not indent: " + name)
    } else {
        Require(!FeedbackNode(semantics, role, name).Focused, "Tab did not leave the editor: " + name)
    }
    SelectorKey(id, SDLScancode.Tab, SDLKeymod.Shift)
    PumpFrames(window, 4)
    if multiline {
        Require(window.Focus.Editor?.Text == "keyboarkeyboar", "Editor Tab and Shift+Tab did not indent and outdent: " + name)
    } else {
        Require(FeedbackNode(semantics, role, name).Focused, "Shift+Tab did not return to the editor: " + name)
    }
    SendKey(id, SDLScancode.Return)
    SendKey(id, SDLScancode.Escape)
    PumpFrames(window, 4)
    Console.WriteLine("PASS: editor typing, Backspace, select all, copy, paste, Enter, Escape, Tab and Shift+Tab: " + name)
}

internal class AddonFrameHost : Cell {
    internal var Invalid bool
    internal var FocusEvents int32
    internal var BlurEvents int32
    internal let Frame ElementHandle = ElementHandle()
    internal let Other ElementHandle = ElementHandle()
    internal let SearchFrame ElementHandle = ElementHandle()
    internal let Leading ElementHandle = ElementHandle()
    internal let Trailing ElementHandle = ElementHandle()

    public override func Build() Blob {
        let leading = MaterialIcons.Create("search", 16, ConsumerTheme.Read().MutedTextColor)
        leading.Handle = Leading
        let trailing = MaterialIcons.Create("close", 16, ConsumerTheme.Read().MutedTextColor)
        trailing.Handle = Trailing
        return Container{
            Width: Percent(100),
            Height: Percent(100),
            Padding: 20,
            Gap: 16,
            Container{
                Handle: Frame,
                Width: 280,
                Height: 48,
                TextField{
                    Value: "team",
                    AccessibilityName: "Addon field",
                    Width: Percent(100),
                    EntryHeight: 48,
                    BorderWidth: 4,
                    BorderRadius: 12,
                    Invalid: Invalid,
                    PrefixAddon: Text{Content: "https://"},
                    SuffixAddon: Text{Content: ".dev"},
                    ConfigureEntry: (input, prepared TextEntry) -> {
                    prepared.Value = input.Value ?? ""
                    prepared.Controlled = input.Controlled
                    prepared.FontFamily = input.FontFamily!!
                    prepared.FontSize = input.FontSize!!
                    prepared.Color = input.TextColor!!
                    prepared.Padding = Edges{Left: input.PaddingHorizontal!!, Right: input.PaddingHorizontal!!}
                    prepared.OnChange = input.OnChange
                    prepared.OnSubmit = input.OnSubmit
                    prepared.OnFocus = event -> FocusEvents++
                    prepared.OnBlur = event -> BlurEvents++
                },
                }.Build(),
            },
            Container{
                Handle: SearchFrame,
                Width: 280,
                Height: 48,
                TextField{
                    Value: "Search widgets",
                    AccessibilityName: "Search",
                    Width: Percent(100),
                    EntryHeight: 48,
                    Leading: leading,
                    Trailing: trailing,
                }.Build(),
            },
            Button{Handle: Other, Width: 60, Height: 24},
        }
    }
}

func AddonFramePixels() {
    let host = AddonFrameHost()
    let semantics = SearchListSemantics()
    let window = Window{Root: host, Size: LayoutSize(360, 240), AccessibilityAdapter: semantics}
    RunNativeWindow(window, () -> {
        window.Open()
        for palette in[]Theme{ConsumerThemes.Bone(), ConsumerThemes.Ink()} {
            ConsumerThemes.Attach(window, palette)
            for invalid in[]bool{false, true} {
                host.Invalid = invalid
                host.Rebuild()
                PumpFrames(window, 6)
                for focused in[]bool{false, true} {
                    let hadFocus = FindSemantics(semantics.Tree?.Root, "Addon field")!!.Focused
                    let priorFocus = host.FocusEvents
                    let priorBlur = host.BlurEvents
                    if focused {
                        window.PerformAccessibilityAction(
                            FindSemantics(semantics.Tree?.Root, "Addon field")!!.Id,
                            AccessibilityActionRequest(AccessibilityAction.Focus)
                        )
                    } else {
                        host.Other.Focus()
                    }
                    PumpFrames(window, 4)
                    Require(host.FocusEvents == priorFocus + (focused && !hadFocus ? 1: 0)
                        && host.BlurEvents == priorBlur + (!focused && hadFocus ? 1: 0),
                        "TextField CreateEntry focus/blur callbacks did not fire exactly once per transition")
                    Require(
                        FindSemantics(semantics.Tree?.Root, "Addon field")!!.Focused == focused,
                        "Addon border check did not reach the requested focus state"
                    )
                    let box = host.Frame.BorderBox
                    let image = ThemeCapture(window)
                    let resolvedPalette = ConsumerTheme.Read(window)
                    Require(ThemePoint(image, window, box.X + box.Width / 2,
                        box.Y - resolvedPalette.FocusRingOffset - resolvedPalette.FocusRingWidth / 2,
                        focused ? resolvedPalette.FocusColor: resolvedPalette.CanvasColor),
                        "TextField factory focus callbacks did not preserve frame focus visibility")
                    let pixelScale = float64(image.Width) / float64(window.NativeWidth)
                    let pixelAt = int32(box.Y * pixelScale) * int32(image.RowBytes) + int32(box.X * pixelScale) * 4
                    let canvas = resolvedPalette.CanvasColor
                    let focus = resolvedPalette.FocusColor
                    let coverage = focused ? (float64(image.Pixels[pixelAt]) / 255.0 - canvas.R) / (focus.R - canvas.R): 0.0
                    let corner = Color.Rgb(
                        int32(Math.Round((canvas.R + (focus.R - canvas.R) * coverage) * 255)),
                        int32(Math.Round((canvas.G + (focus.G - canvas.G) * coverage) * 255)),
                        int32(Math.Round((canvas.B + (focus.B - canvas.B) * coverage) * 255))
                    )
                    let cornerMatches = ThemePoint(image, window, box.X, box.Y, canvas)
                        || focused && coverage >= 0 && coverage <= 1 && ThemePoint(image, window, box.X, box.Y, corner)
                    let border = invalid ? resolvedPalette.DangerColor: resolvedPalette.InputBorderColor
                    for offset in[]Point{
                        Point{X: 24, Y: 1},
                        Point{X: box.Width - 24, Y: 1},
                        Point{X: 24, Y: box.Height - 2},
                        Point{X: box.Width - 24, Y: box.Height - 2},
                        Point{X: 5, Y: 5},
                        Point{X: box.Width - 6, Y: 5},
                        Point{X: 5, Y: box.Height - 6},
                        Point{X: box.Width - 6, Y: box.Height - 6},
                    } {
                        Require(
                            ThemePoint(image, window, box.X + offset.X, box.Y + offset.Y, border),
                            "TextField addon covered its frame border or rounded corner"
                        )
                    }
                    Require(
                        cornerMatches,
                        "TextField addon painted outside its rounded corner"
                    )
                }
            }
            let search = host.SearchFrame.BorderBox
            let leading = host.Leading.BorderBox
            let trailing = host.Trailing.BorderBox
            CaptureIssueProof(
                window,
                "textfield-leading-" + (palette.FrameTheme == SystemTheme.Light ? "light": "dark")
            )
            let scale = float64(ThemeCapture(window).Width) / float64(window.NativeWidth)
            let inset = Math.Round(13 * scale, MidpointRounding.AwayFromZero) / scale
            Require(
                Math.Abs(leading.X - search.X - inset) < 0.1
                && Math.Abs(search.X + search.Width - trailing.X - trailing.Width - inset) < 0.1
                && leading.Width == 16 && trailing.Width == 16,
                "TextField adornment slots lost their horizontal inset or fixed width"
            )
        }
    })
    Console.WriteLine("PASS: addon frame pixels in light, dark, focused and invalid fields")
}
